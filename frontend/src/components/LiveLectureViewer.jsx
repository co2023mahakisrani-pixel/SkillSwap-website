import React, { useState, useEffect, useCallback } from 'react'
import { useWebSocket } from '../context/WebSocketContext'
import { Heart, MessageCircle, Send, Users, Zap } from 'lucide-react'

/**
 * LiveLectureViewer Component
 * Displays live lecture stream with real-time interactions
 */
const LiveLectureViewer = ({ lectureId, lectureTitle, teacherName, onEnd }) => {
  const { joinLecture, leaveLecture, sendLectureComment, updateLectureProgress, sendLectureReaction } = useWebSocket()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [viewers, setViewers] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [quality, setQuality] = useState('auto')
  const [reactions, setReactions] = useState({})
  const videoRef = React.useRef(null)

  useEffect(() => {
    // Join lecture on mount
    joinLecture(lectureId)

    // Listen for comment events
    const handleNewComment = (event) => {
      setComments(prev => [...prev, event.detail])
    }

    const handleViewersUpdate = (event) => {
      setViewers(event.detail.viewerCount)
    }

    const handleReaction = (event) => {
      const { userId, reaction, timestamp } = event.detail
      setReactions(prev => ({
        ...prev,
        [timestamp]: { userId, reaction }
      }))
      // Auto-remove reaction after 2 seconds
      setTimeout(() => {
        setReactions(prev => {
          const newReactions = { ...prev }
          delete newReactions[timestamp]
          return newReactions
        })
      }, 2000)
    }

    window.addEventListener('lectureCommentAdded', handleNewComment)
    window.addEventListener('lectureViewersUpdated', handleViewersUpdate)
    window.addEventListener('lectureReaction', handleReaction)

    return () => {
      window.removeEventListener('lectureCommentAdded', handleNewComment)
      window.removeEventListener('lectureViewersUpdated', handleViewersUpdate)
      window.removeEventListener('lectureReaction', handleReaction)
      leaveLecture(lectureId)
    }
  }, [lectureId, joinLecture, leaveLecture])

  // Update progress periodically
  useEffect(() => {
    if (!videoRef.current) return

    const progressInterval = setInterval(() => {
      const video = videoRef.current
      if (video) {
        setCurrentTime(video.currentTime)
        setDuration(video.duration)
        updateLectureProgress(lectureId, video.currentTime, video.duration)
      }
    }, 5000)

    return () => clearInterval(progressInterval)
  }, [lectureId, updateLectureProgress])

  const handleSendComment = useCallback(() => {
    if (newComment.trim()) {
      sendLectureComment(lectureId, newComment)
      setNewComment('')
    }
  }, [lectureId, newComment, sendLectureComment])

  const handleReaction = useCallback((reactionType) => {
    sendLectureReaction(lectureId, reactionType)
  }, [lectureId, sendLectureReaction])

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendComment()
    }
  }

  const getWatchProgress = () => {
    if (duration === 0) return 0
    return (currentTime / duration) * 100
  }

  return (
    <div className={`flex h-screen ${isFullscreen ? 'fixed inset-0 z-50' : 'flex-col'}`}>
      {/* Video Player Section */}
      <div className="flex-1 bg-black relative">
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          controls
          controlsList="nodownload"
          onFullscreenChange={() => setIsFullscreen(!isFullscreen)}
        >
          <source src={`/api/live/${lectureId}/stream?format=hls`} type="application/x-mpegURL" />
          Your browser does not support the video tag.
        </video>

        {/* Live Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full animate-pulse">
          <div className="w-2 h-2 bg-white rounded-full"></div>
          <span className="text-sm font-semibold">LIVE</span>
        </div>

        {/* Viewer Count */}
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-gray-900 bg-opacity-70 text-white px-3 py-1 rounded-lg">
          <Users size={16} />
          <span className="text-sm font-semibold">{viewers.toLocaleString()} watching</span>
        </div>

        {/* Quality Selector */}
        <div className="absolute bottom-20 right-4 bg-gray-900 bg-opacity-70 rounded-lg p-2">
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="bg-gray-800 text-white text-xs py-1 px-2 rounded border border-gray-700"
          >
            <option value="auto">Auto</option>
            <option value="720p">720p</option>
            <option value="480p">480p</option>
            <option value="360p">360p</option>
          </select>
        </div>

        {/* Reaction Buttons (Floating) */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-gray-900 bg-opacity-70 rounded-full p-2">
          <button
            onClick={() => handleReaction('thumbsUp')}
            className="text-white hover:text-yellow-300 transition"
            title="Thumbs Up"
          >
            👍
          </button>
          <button
            onClick={() => handleReaction('fire')}
            className="text-white hover:text-red-400 transition"
            title="Fire"
          >
            🔥
          </button>
          <button
            onClick={() => handleReaction('clap')}
            className="text-white hover:text-blue-400 transition"
            title="Clap"
          >
            👏
          </button>
          <button
            onClick={() => handleReaction('heart')}
            className="text-white hover:text-pink-400 transition"
            title="Heart"
          >
            ❤️
          </button>
        </div>
      </div>

      {/* Sidebar: Teacher Info & Comments */}
      <div className={`flex ${isFullscreen ? 'hidden' : 'flex-col md:flex-row gap-4'} p-4 bg-gray-50`}>
        {/* Teacher Info Section */}
        <div className="flex-shrink-0 md:w-1/4 bg-white rounded-lg shadow p-4">
          <h2 className="text-xl font-bold text-gray-900">{lectureTitle}</h2>
          <p className="text-gray-600 text-sm mt-2">by {teacherName}</p>
          <div className="mt-4 text-sm text-gray-700">
            <p>Duration: {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}</p>
            <p>Watch Progress: {Math.round(getWatchProgress())}%</p>
          </div>
        </div>

        {/* Comments Section */}
        <div className="flex-1 md:w-3/4 flex flex-col bg-white rounded-lg shadow">
          {/* Comments List */}
          <div className="flex-1 overflow-y-auto p-4 border-b border-gray-200 space-y-3 max-h-64">
            {comments.length === 0 ? (
              <p className="text-center text-gray-400 text-sm">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment, idx) => (
                <div key={idx} className="border-l-4 border-blue-500 pl-3">
                  <p className="font-semibold text-sm text-gray-900">{comment.user?.name || 'Anonymous'}</p>
                  <p className="text-sm text-gray-700">{comment.text}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(comment.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Comment Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Share your thoughts..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSendComment}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* End Lecture Button */}
        <div className="flex-shrink-0">
          <button
            onClick={onEnd}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            Leave Lecture
          </button>
        </div>
      </div>

      {/* Floating Reactions Display */}
      <div className="fixed right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
        {Object.values(reactions).map((reaction, idx) => (
          <div
            key={idx}
            className="animate-bounce text-3xl mb-2"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {reaction.reaction}
          </div>
        ))}
      </div>
    </div>
  )
}

export default LiveLectureViewer
