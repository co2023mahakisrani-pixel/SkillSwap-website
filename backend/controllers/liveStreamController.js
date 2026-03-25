/**
 * Enhanced Lecture Controller
 * Handles both on-demand and live streaming lectures
 */

const Lecture = require('../models/Lecture')
const Video = require('../models/Video')
const User = require('../models/User')
const Progress = require('../models/Progress')
const VideoProgress = require('../models/VideoProgress')
const TokenHistory = require('../models/TokenHistory')
const OnlineLectureService = require('../services/onlineLectureService')
const { emitToUser, emitToLecture } = require('../websocket/socketHandler')

/**
 * Start a live lecture stream
 */
exports.startLiveLecture = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id
    const io = req.app.get('io')

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Verify the user is the teacher of this lecture
    if (lecture.teacherId !== userId) {
      return res.status(403).json({ message: 'Not authorized to start this lecture' })
    }

    const result = await OnlineLectureService.startLiveLecture(io, lectureId, userId)
    
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * End a live lecture stream
 */
exports.endLiveLecture = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id
    const io = req.app.get('io')

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Verify the user is the teacher of this lecture
    if (lecture.teacherId !== userId) {
      return res.status(403).json({ message: 'Not authorized to end this lecture' })
    }

    const result = await OnlineLectureService.endLiveLecture(io, lectureId, userId)
    
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Get streaming URL for a lecture
 */
exports.getStreamingUrl = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const { format = 'hls' } = req.query

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Generate streaming URL
    const streamingUrl = OnlineLectureService.generateStreamingUrl(lectureId, format)

    res.json({
      lectureId,
      streamingUrl,
      title: lecture.title,
      isLive: lecture.isLive,
      format,
      duration: lecture.recordedDuration || lecture.duration,
      thumbnailUrl: lecture.videoUrl // Can be replaced with actual thumbnail
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get lecture analytics
 */
exports.getLectureAnalytics = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Verify authorization
    if (lecture.teacherId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view analytics' })
    }

    const analytics = await OnlineLectureService.getLectureAnalytics(lectureId)
    
    res.json(analytics)
  } catch (error) {
    next(error)
  }
}

/**
 * Get live lecture status
 */
exports.getLiveLectureStatus = async (req, res, next) => {
  try {
    const { lectureId } = req.params

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    res.json({
      lectureId,
      isLive: lecture.isLive,
      startTime: lecture.startTime,
      endTime: lecture.endTime,
      recordedDuration: lecture.recordedDuration,
      isRecorded: lecture.isRecorded,
      teacher: {
        id: lecture.teacherId,
        name: lecture.teacher?.name
      }
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Upload lecture recording
 */
exports.uploadRecording = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id
    const { videoUrl, duration } = req.body

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Verify authorization
    if (lecture.teacherId !== userId) {
      return res.status(403).json({ message: 'Not authorized to upload recording' })
    }

    const result = await OnlineLectureService.recordLecture(lectureId, videoUrl, duration)
    
    res.json(result)
  } catch (error) {
    next(error)
  }
}

/**
 * Get live lecture schedule for a user
 */
exports.getUpcomingLectures = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query
    const offset = (page - 1) * limit

    const upcoming = await Lecture.findAndCountAll({
      where: {
        startTime: { [require('sequelize').Op.gt]: new Date() }
      },
      include: [
        {
          model: User,
          as: 'teacher',
          attributes: ['id', 'name', 'avatar', 'profileTitle']
        }
      ],
      order: [['startTime', 'ASC']],
      limit: parseInt(limit),
      offset,
      distinct: true
    })

    res.json({
      lectures: upcoming.rows,
      total: upcoming.count,
      pages: Math.ceil(upcoming.count / limit)
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Save viewer watch progress
 */
exports.updateViewerProgress = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id
    const { currentTime, duration, quality } = req.body

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Update or create video progress
    await VideoProgress.findOrCreate({
      where: { userId, videoId: lectureId },
      defaults: {
        currentTime,
        watchedPercentage: (currentTime / duration) * 100,
        quality: quality || 'auto',
        lastWatchedAt: new Date()
      },
      hooks: false
    }).then(([progress, created]) => {
      if (!created) {
        progress.update({
          currentTime,
          watchedPercentage: (currentTime / duration) * 100,
          quality: quality || 'auto',
          lastWatchedAt: new Date()
        })
      }
    })

    // Increment view count if first time viewing
    if (currentTime === 0 && process.env.INCREMENT_VIEWS !== 'false') {
      await lecture.increment('views')
    }

    res.json({
      success: true,
      lectureId,
      currentTime,
      watchedPercentage: (currentTime / duration) * 100
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get viewer stats for a lecture
 */
exports.getViewerStats = async (req, res, next) => {
  try {
    const { lectureId } = req.params
    const userId = req.user.id

    const lecture = await Lecture.findByPk(lectureId)
    
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' })
    }

    // Verify authorization
    if (lecture.teacherId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' })
    }

    // Get viewer statistics
    const viewers = await VideoProgress.findAll({
      where: { videoId: lectureId },
      attributes: ['userId', 'watchedPercentage', 'currentTime', 'lastWatchedAt'],
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'avatar'],
          required: false
        }
      ]
    })

    const stats = {
      totalViewers: viewers.length,
      avgWatchPercentage: viewers.reduce((avg, v) => avg + v.watchedPercentage, 0) / viewers.length || 0,
      completedCount: viewers.filter(v => v.watchedPercentage >= 90).length,
      viewers: viewers.map(v => ({
        userId: v.userId,
        name: v.User?.name,
        watchedPercentage: v.watchedPercentage,
        lastWatchedAt: v.lastWatchedAt
      }))
    }

    res.json(stats)
  } catch (error) {
    next(error)
  }
}

module.exports = exports
