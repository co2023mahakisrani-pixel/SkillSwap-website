import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Play, Square, BarChart3, Users, Eye, Clock } from 'lucide-react'

/**
 * Teacher Live Lecture Dashboard
 * Allows teachers to start/end live lectures and view analytics
 */
const TeacherLiveStream = ({ lectureId, lectureTitle, onClose }) => {
  const [isLive, setIsLive] = useState(false)
  const [analytics, setAnalytics] = useState(null)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 5000)
    return () => clearInterval(interval)
  }, [lectureId])

  const fetchStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/live/${lectureId}/status`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setIsLive(response.data.isLive)
      setStatus(response.data)
    } catch (err) {
      console.error('Error fetching status:', err)
    }
  }

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/api/live/${lectureId}/analytics`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setAnalytics(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  const startLecture = async () => {
    try {
      setLoading(true)
      const response = await axios.post(`${API_URL}/api/live/${lectureId}/start`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setIsLive(true)
      setStatus(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start lecture')
    } finally {
      setLoading(false)
    }
  }

  const endLecture = async () => {
    try {
      setLoading(true)
      const response = await axios.post(`${API_URL}/api/live/${lectureId}/end`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })
      setIsLive(false)
      setStatus(response.data)
      await fetchAnalytics()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to end lecture')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{lectureTitle}</h1>
          <p className="text-gray-600">Live Stream Management</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl"
        >
          ✕
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Live Status Card */}
      <div className={`rounded-lg p-6 mb-6 ${isLive ? 'bg-red-50 border-2 border-red-500' : 'bg-gray-50 border-2 border-gray-300'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {isLive ? '🔴 LIVE NOW' : '⚪ NOT LIVE'}
            </h2>
            {status && (
              <p className="text-sm text-gray-600 mt-1">
                {isLive
                  ? `Started at ${new Date(status.startTime).toLocaleTimeString()}`
                  : 'Click "Start Lecture" to go live'}
              </p>
            )}
          </div>
          <div>
            {isLive ? (
              <button
                onClick={endLecture}
                disabled={loading}
                className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 transition"
              >
                <Square size={20} />
                End Lecture
              </button>
            ) : (
              <button
                onClick={startLecture}
                disabled={loading}
                className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg flex items-center gap-2 transition"
              >
                <Play size={20} />
                Start Lecture
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      {isLive && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="w-full text-left flex items-center gap-2 font-semibold text-blue-900 hover:text-blue-700"
          >
            <BarChart3 size={20} />
            View Live Analytics
          </button>
        </div>
      )}

      {/* Streaming URL */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Streaming URL</h3>
        <div className="bg-gray-100 p-4 rounded-lg border border-gray-300">
          <code className="text-sm text-gray-700 break-all">
            {API_URL}/api/live/{lectureId}/stream?format=hls
          </code>
        </div>
        <p className="text-sm text-gray-600 mt-2">Share this URL with viewers or embed in your streaming platform</p>
      </div>

      {/* Analytics Display */}
      {analytics && (
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Analytics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users size={20} className="text-blue-600" />
                <span className="text-sm text-gray-600">Total Viewers</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{analytics.viewers}</p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Eye size={20} className="text-green-600" />
                <span className="text-sm text-gray-600">Views</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{analytics.engagement.views}</p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={20} className="text-purple-600" />
                <span className="text-sm text-gray-600">Avg Watch Time</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{analytics.avgWatchTime}s</p>
            </div>

            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">💬</span>
                <span className="text-sm text-gray-600">Comments</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{analytics.engagement.comments}</p>
            </div>
          </div>

          {/* Average Watch Percentage */}
          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-2">Viewer Engagement</h4>
            <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(analytics.viewers ? analytics.avgWatchTime : 0, 100)}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Average watch percentage: {Math.round(analytics.avgWatchTime || 0)}%
            </p>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 border-t pt-6 bg-gray-50 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">How to Stream</h4>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          <li>Click "Start Lecture" to go live</li>
          <li>Share the streaming URL with viewers or embed in your platform</li>
          <li>Viewers can watch in real-time, comment, and react</li>
          <li>Click "End Lecture" to finish streaming (can be recorded automatically)</li>
          <li>View analytics to see engagement metrics</li>
        </ol>
      </div>
    </div>
  )
}

export default TeacherLiveStream
