/**
 * Online Lecture Service
 * Manages live lecture streaming, viewer tracking, and real-time interactions
 */

const { emitToLecture } = require('../websocket/socketHandler')
const Lecture = require('../models/Lecture')
const User = require('../models/User')
const VideoProgress = require('../models/VideoProgress')

class OnlineLectureService {
  /**
   * Start a live lecture
   */
  static async startLiveLecture(io, lectureId, teacherId) {
    try {
      const lecture = await Lecture.findByPk(lectureId)
      
      if (!lecture) {
        throw new Error('Lecture not found')
      }

      if (lecture.teacherId !== teacherId) {
        throw new Error('Only teacher can start the lecture')
      }

      // Update lecture as live
      await lecture.update({
        isLive: true,
        startTime: new Date()
      })

      // Notify all subscribed users
      const users = await User.findAll({
        attributes: ['id', 'email']
      })

      users.forEach(user => {
        io.to(`user:${user.id}`).emit('lecture:started', {
          lectureId,
          title: lecture.title,
          startTime: lecture.startTime
        })
      })

      return {
        success: true,
        message: 'Lecture started successfully',
        lectureId,
        startTime: lecture.startTime
      }
    } catch (error) {
      console.error('Error starting live lecture:', error)
      throw error
    }
  }

  /**
   * End a live lecture
   */
  static async endLiveLecture(io, lectureId, teacherId) {
    try {
      const lecture = await Lecture.findByPk(lectureId)
      
      if (!lecture) {
        throw new Error('Lecture not found')
      }

      if (lecture.teacherId !== teacherId) {
        throw new Error('Only teacher can end the lecture')
      }

      const endTime = new Date()
      const duration = (endTime - lecture.startTime) / 1000 / 60 // in minutes

      await lecture.update({
        isLive: false,
        endTime: endTime,
        recordedDuration: duration
      })

      // Notify all viewers
      emitToLecture(io, lectureId, 'lecture:ended', {
        lectureId,
        endTime,
        totalDuration: duration
      })

      return {
        success: true,
        message: 'Lecture ended successfully',
        lectureId,
        duration
      }
    } catch (error) {
      console.error('Error ending live lecture:', error)
      throw error
    }
  }

  /**
   * Get lecture analytics
   */
  static async getLectureAnalytics(lectureId) {
    try {
      const lecture = await Lecture.findByPk(lectureId)
      
      if (!lecture) {
        throw new Error('Lecture not found')
      }

      // Get viewer count
      const viewers = await VideoProgress.count({
        where: { videoId: lectureId }
      })

      // Get average watch time
      const avgWatchTime = await VideoProgress.findAll({
        where: { videoId: lectureId },
        attributes: ['currentTime'],
        raw: true
      }).then(records => {
        if (records.length === 0) return 0
        const total = records.reduce((sum, r) => sum + (r.currentTime || 0), 0)
        return Math.round(total / records.length)
      })

      // Get engagement metrics
      const comments = await VideoProgress.count({
        where: { videoId: lectureId }
      })

      return {
        lectureId,
        title: lecture.title,
        viewers,
        avgWatchTime,
        startTime: lecture.startTime,
        endTime: lecture.endTime,
        isLive: lecture.isLive,
        recordedDuration: lecture.recordedDuration,
        isPremium: lecture.isPremium,
        engagement: {
          views: lecture.views,
          comments: comments
        }
      }
    } catch (error) {
      console.error('Error fetching lecture analytics:', error)
      throw error
    }
  }

  /**
   * Record lecture for on-demand viewing
   */
  static async recordLecture(lectureId, videoUrl, recordedDuration) {
    try {
      const lecture = await Lecture.findByPk(lectureId)
      
      if (!lecture) {
        throw new Error('Lecture not found')
      }

      await lecture.update({
        videoUrl: videoUrl,
        recordedDuration: recordedDuration,
        isRecorded: true
      })

      return {
        success: true,
        lectureId,
        videoUrl,
        recordedDuration
      }
    } catch (error) {
      console.error('Error recording lecture:', error)
      throw error
    }
  }

  /**
   * Generate streaming URL for CDN
   */
  static generateStreamingUrl(lectureId, format = 'hls') {
    // This would integrate with services like AWS CloudFront, Cloudinary, or RTMP servers
    const baseUrl = process.env.STREAMING_BASE_URL || 'https://stream.example.com'
    const streamKey = `lecture-${lectureId}`
    
    switch (format) {
      case 'hls':
        return `${baseUrl}/hls/${streamKey}/playlist.m3u8`
      case 'dash':
        return `${baseUrl}/dash/${streamKey}/manifest.mpd`
      case 'rtmp':
        return `rtmp://stream.example.com/live/${streamKey}`
      default:
        return `${baseUrl}/live/${streamKey}`
    }
  }

  /**
   * Update viewer quality preference
   */
  static updateViewerQuality(io, lectureId, userId, quality) {
    emitToLecture(io, lectureId, 'lecture:quality:update', {
      lectureId,
      userId,
      quality, // '720p', '480p', '360p', '240p'
      timestamp: new Date()
    })
  }

  /**
   * Broadcast screen share notification
   */
  static broadcastScreenShare(io, lectureId, teacherId, isSharing) {
    emitToLecture(io, lectureId, 'lecture:screenshare', {
      lectureId,
      teacherId,
      isSharing,
      timestamp: new Date()
    })
  }

  /**
   * Handle recording chunk upload
   */
  static async saveRecordingChunk(lectureId, chunkData, chunkIndex) {
    try {
      // This would save video chunks to cloud storage
      // Integration point for AWS S3, Cloudinary, or similar
      console.log(`Saving chunk ${chunkIndex} for lecture ${lectureId}`)
      
      return {
        success: true,
        lectureId,
        chunkIndex,
        size: chunkData.length
      }
    } catch (error) {
      console.error('Error saving recording chunk:', error)
      throw error
    }
  }
}

module.exports = OnlineLectureService
