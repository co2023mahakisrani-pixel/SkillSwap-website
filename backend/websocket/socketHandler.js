const jwt = require('jsonwebtoken')

const userSockets = new Map() // userId -> socket.id mapping
const activeLectures = new Map() // lectureId -> { viewers, startTime, teacher }
const lectureViewers = new Map() // lectureId -> Set of userIds watching

const socketHandler = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token
    if (!token) {
      return next(new Error('Authentication error'))
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = decoded.id
      next()
    } catch (error) {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected via WebSocket`)
    
    // Store user-socket mapping
    userSockets.set(socket.userId, socket.id)
    
    // Join user to their personal room
    socket.join(`user:${socket.userId}`)

    // Handle token updates from client
    socket.on('token:update', (data) => {
      console.log(`Token update for user ${socket.userId}:`, data)
      // Broadcast to all connected clients of this user (multiple tabs)
      io.to(`user:${socket.userId}`).emit('token:updated', data)
    })

    // Handle activity log updates
    socket.on('activity:update', (data) => {
      console.log(`Activity update for user ${socket.userId}:`, data)
      io.to(`user:${socket.userId}`).emit('activity:updated', data)
    })

    // Handle course enrollment (token deduction)
    socket.on('course:enroll', async (data) => {
      const { courseId, tokensRequired } = data
      console.log(`User ${socket.userId} enrolling in course ${courseId}`)
      
      try {
        const User = require('../models/User')
        const user = await User.findByPk(socket.userId)
        
        if (!user) {
          socket.emit('course:enroll:error', { message: 'User not found' })
          return
        }

        if (user.tokens < tokensRequired) {
          socket.emit('course:enroll:error', { message: 'Insufficient tokens' })
          return
        }

        // Deduct tokens
        await user.update({ tokens: user.tokens - tokensRequired })

        // Broadcast token update to all user's connections
        io.to(`user:${socket.userId}`).emit('token:updated', {
          tokens: user.tokens,
          delta: -tokensRequired,
          reason: 'course_enrollment',
          courseId
        })

        socket.emit('course:enroll:success', {
          tokens: user.tokens,
          courseId
        })
      } catch (error) {
        console.error('Course enrollment error:', error)
        socket.emit('course:enroll:error', { message: 'Enrollment failed' })
      }
    })

    // Handle course completion (activity logging)
    socket.on('course:complete', async (data) => {
      const { courseId, timeSpent, tokensEarned = 0 } = data
      console.log(`User ${socket.userId} completed course ${courseId}`)

      try {
        const User = require('../models/User')
        const user = await User.findByPk(socket.userId)

        if (user && tokensEarned > 0) {
          await user.update({ 
            tokens: user.tokens + tokensEarned,
            lecturesCompleted: user.lecturesCompleted + 1,
            totalHours: user.totalHours + timeSpent
          })

          // Broadcast token update
          io.to(`user:${socket.userId}`).emit('token:updated', {
            tokens: user.tokens,
            delta: tokensEarned,
            reason: 'course_completion',
            courseId
          })
        }

        // Broadcast activity update
        io.to(`user:${socket.userId}`).emit('activity:updated', {
          type: 'course_completion',
          courseId,
          timeSpent,
          tokensEarned,
          timestamp: new Date()
        })

        socket.emit('course:complete:success', { message: 'Course completion logged' })
      } catch (error) {
        console.error('Course completion error:', error)
        socket.emit('course:complete:error', { message: 'Failed to log completion' })
      }
    })

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`)
      userSockets.delete(socket.userId)
      
      // Remove from active lectures
      lectureViewers.forEach((viewers, lectureId) => {
        if (viewers.has(socket.userId)) {
          viewers.delete(socket.userId)
          io.to(`lecture:${lectureId}`).emit('lecture:viewers:update', {
            lectureId,
            viewerCount: viewers.size,
            viewers: Array.from(viewers)
          })
        }
      })
    })

    // ===== LIVE LECTURE FEATURES =====

    // Join live lecture stream
    socket.on('lecture:join', async (data) => {
      const { lectureId } = data
      console.log(`User ${socket.userId} joining lecture ${lectureId}`)

      try {
        const Lecture = require('../models/Lecture')
        const User = require('../models/User')
        
        const lecture = await Lecture.findByPk(lectureId, {
          include: [{ model: User, as: 'teacher', attributes: ['id', 'name', 'avatar', 'profileTitle'] }]
        })

        if (!lecture) {
          socket.emit('lecture:join:error', { message: 'Lecture not found' })
          return
        }

        // Join room for this lecture
        socket.join(`lecture:${lectureId}`)

        // Track viewer
        if (!lectureViewers.has(lectureId)) {
          lectureViewers.set(lectureId, new Set())
        }
        lectureViewers.get(lectureId).add(socket.userId)

        // Notify others about new viewer
        const viewers = lectureViewers.get(lectureId)
        io.to(`lecture:${lectureId}`).emit('lecture:viewers:update', {
          lectureId,
          viewerCount: viewers.size,
          viewers: Array.from(viewers)
        })

        // Send lecture details to user
        socket.emit('lecture:joined', {
          lectureId,
          title: lecture.title,
          teacher: lecture.teacher,
          viewerCount: viewers.size,
          isLive: lecture.isLive,
          startTime: lecture.startTime
        })

        console.log(`Lecture ${lectureId} now has ${viewers.size} viewers`)
      } catch (error) {
        console.error('Error joining lecture:', error)
        socket.emit('lecture:join:error', { message: 'Failed to join lecture' })
      }
    })

    // Leave lecture stream
    socket.on('lecture:leave', (data) => {
      const { lectureId } = data
      socket.leave(`lecture:${lectureId}`)
      
      if (lectureViewers.has(lectureId)) {
        lectureViewers.get(lectureId).delete(socket.userId)
        const viewers = lectureViewers.get(lectureId)
        
        io.to(`lecture:${lectureId}`).emit('lecture:viewers:update', {
          lectureId,
          viewerCount: viewers.size,
          viewers: Array.from(viewers)
        })

        // Clean up if no viewers
        if (viewers.size === 0) {
          lectureViewers.delete(lectureId)
        }
      }
    })

    // Handle live lecture comments/chat
    socket.on('lecture:comment', async (data) => {
      const { lectureId, comment } = data
      console.log(`Comment on lecture ${lectureId} from user ${socket.userId}:`, comment)

      try {
        const VideoComment = require('../models/VideoComment')
        const User = require('../models/User')

        const user = await User.findByPk(socket.userId, {
          attributes: ['id', 'name', 'avatar']
        })

        const savedComment = await VideoComment.create({
          videoId: lectureId,
          userId: socket.userId,
          comment: comment.text,
          timestamp: new Date()
        })

        // Broadcast comment to all viewers of this lecture
        io.to(`lecture:${lectureId}`).emit('lecture:new:comment', {
          id: savedComment.id,
          lectureId,
          user: {
            id: user.id,
            name: user.name,
            avatar: user.avatar
          },
          text: comment.text,
          timestamp: savedComment.createdAt,
          likes: 0
        })
      } catch (error) {
        console.error('Error posting comment:', error)
        socket.emit('lecture:comment:error', { message: 'Failed to post comment' })
      }
    })

    // Handle lecture progress tracking
    socket.on('lecture:progress', async (data) => {
      const { lectureId, currentTime, duration, percentage } = data

      try {
        const VideoProgress = require('../models/VideoProgress')

        await VideoProgress.findOrCreate({
          where: { userId: socket.userId, videoId: lectureId },
          defaults: {
            currentTime,
            watchedPercentage: percentage || (currentTime / duration * 100)
          },
          hooks: false
        }).then(([progress, created]) => {
          if (!created) {
            progress.update({
              currentTime,
              watchedPercentage: percentage || (currentTime / duration * 100),
              lastWatchedAt: new Date()
            })
          }
        })

        // Broadcast progress to teacher if live
        if (lectureViewers.has(lectureId)) {
          io.to(`lecture:${lectureId}`).emit('lecture:progress:update', {
            lectureId,
            userId: socket.userId,
            percentage: percentage || (currentTime / duration * 100)
          })
        }
      } catch (error) {
        console.error('Error updating lecture progress:', error)
      }
    })

    // Handle lecture reactions/engagement
    socket.on('lecture:reaction', (data) => {
      const { lectureId, reaction } = data
      console.log(`User ${socket.userId} reacted with ${reaction} to lecture ${lectureId}`)

      // Broadcast reaction to all viewers
      io.to(`lecture:${lectureId}`).emit('lecture:reaction', {
        lectureId,
        userId: socket.userId,
        reaction,
        timestamp: new Date()
      })
    })
  })

  return io
}

// Helper function to emit to specific user
const emitToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data)
}

// Helper function to emit to lecture viewers
const emitToLecture = (io, lectureId, event, data) => {
  io.to(`lecture:${lectureId}`).emit(event, data)
}

// Helper function to get active lecture info
const getActiveLectureInfo = (lectureId) => {
  if (lectureViewers.has(lectureId)) {
    return {
      lectureId,
      viewerCount: lectureViewers.get(lectureId).size,
      viewers: Array.from(lectureViewers.get(lectureId)),
      isActive: true
    }
  }
  return {
    lectureId,
    viewerCount: 0,
    viewers: [],
    isActive: false
  }
}

module.exports = { socketHandler, emitToUser, emitToLecture, getActiveLectureInfo }
