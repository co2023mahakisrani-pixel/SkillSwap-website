/**
 * Live Streaming Routes
 * Routes for managing live lectures and on-demand video playback
 */

const express = require('express')
const router = express.Router()
const liveStreamController = require('../controllers/liveStreamController')
const auth = require('../middleware/auth')

// All routes require authentication
router.use(auth)

// Start a live lecture stream
router.post('/:lectureId/start', liveStreamController.startLiveLecture)

// End a live lecture stream
router.post('/:lectureId/end', liveStreamController.endLiveLecture)

// Get streaming URL for a lecture
router.get('/:lectureId/stream', liveStreamController.getStreamingUrl)

// Get live lecture status
router.get('/:lectureId/status', liveStreamController.getLiveLectureStatus)

// Get lecture Analytics
router.get('/:lectureId/analytics', liveStreamController.getLectureAnalytics)

// Upload lecture recording
router.post('/:lectureId/recording', liveStreamController.uploadRecording)

// Get upcoming live lectures
router.get('/upcoming/schedule', liveStreamController.getUpcomingLectures)

// Update viewer progress
router.post('/:lectureId/progress', liveStreamController.updateViewerProgress)

// Get viewer statistics
router.get('/:lectureId/viewers/stats', liveStreamController.getViewerStats)

module.exports = router
