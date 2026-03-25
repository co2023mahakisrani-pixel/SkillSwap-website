import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import io from 'socket.io-client'
import { AuthContext } from './AuthContext'
import { logCourseCompletion } from '../utils/activityStore'

export const WebSocketContext = createContext()

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const WebSocketProvider = ({ children }) => {
  const { token, user, updateUser } = useContext(AuthContext)
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [activeLecture, setActiveLecture] = useState(null)
  const [lectureViewers, setLectureViewers] = useState(0)
  const [lectureComments, setLectureComments] = useState([])
  const socketRef = useRef(null)

  useEffect(() => {
    if (!token || !user) {
      // Disconnect if no token/user
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setSocket(null)
        setConnected(false)
      }
      return
    }

    // Create socket connection
    const newSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    socketRef.current = newSocket

    newSocket.on('connect', () => {
      console.log('✓ WebSocket connected')
      setConnected(true)
    })

    newSocket.on('disconnect', () => {
      console.log('✗ WebSocket disconnected')
      setConnected(false)
    })

    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error.message)
      setConnected(false)
    })

    // Listen for token updates
    newSocket.on('token:updated', (data) => {
      console.log('Received token update:', data)
      
      if (data.tokens !== undefined) {
        updateUser({ ...user, tokens: data.tokens })
      }

      // Trigger activity log update event
      window.dispatchEvent(new Event('activityLogUpdated'))
    })

    // Listen for activity updates
    newSocket.on('activity:updated', (data) => {
      console.log('Received activity update:', data)
      window.dispatchEvent(new Event('activityLogUpdated'))
    })

    // ===== LIVE LECTURE EVENT LISTENERS =====

    // Listen for lecture viewer updates
    newSocket.on('lecture:viewers:update', (data) => {
      console.log('Lecture viewers updated:', data)
      setLectureViewers(data.viewerCount)
      window.dispatchEvent(new CustomEvent('lectureViewersUpdated', { detail: data }))
    })

    // Listen for new lecture comments
    newSocket.on('lecture:new:comment', (data) => {
      console.log('New lecture comment:', data)
      setLectureComments(prev => [...prev, data])
      window.dispatchEvent(new CustomEvent('lectureCommentAdded', { detail: data }))
    })

    // Listen for lecture progress updates
    newSocket.on('lecture:progress:update', (data) => {
      console.log('Lecture progress update:', data)
      window.dispatchEvent(new CustomEvent('lectureProgressUpdated', { detail: data }))
    })

    // Listen for lecture reactions
    newSocket.on('lecture:reaction', (data) => {
      console.log('Lecture reaction:', data)
      window.dispatchEvent(new CustomEvent('lectureReaction', { detail: data }))
    })

    // Listen for lecture join confirmation
    newSocket.on('lecture:joined', (data) => {
      console.log('Joined lecture:', data)
      setActiveLecture(data)
      setLectureComments([])
      window.dispatchEvent(new CustomEvent('lectureJoined', { detail: data }))
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [token, user?.id])

  const enrollInCourse = (courseId, tokensRequired) => {
    return new Promise((resolve, reject) => {
      if (!socket || !connected) {
        reject(new Error('WebSocket not connected'))
        return
      }

      socket.emit('course:enroll', { courseId, tokensRequired })

      socket.once('course:enroll:success', (data) => {
        resolve(data)
      })

      socket.once('course:enroll:error', (error) => {
        reject(new Error(error.message))
      })

      // Timeout after 5 seconds
      setTimeout(() => {
        reject(new Error('Enrollment timeout'))
      }, 5000)
    })
  }

  const completeCourse = (courseId, timeSpent, tokensEarned = 0) => {
    return new Promise((resolve, reject) => {
      if (!socket || !connected) {
        reject(new Error('WebSocket not connected'))
        return
      }

      socket.emit('course:complete', { courseId, timeSpent, tokensEarned })

      socket.once('course:complete:success', (data) => {
        logCourseCompletion(timeSpent, tokensEarned)
        resolve(data)
      })

      socket.once('course:complete:error', (error) => {
        reject(new Error(error.message))
      })

      // Timeout after 5 seconds
      setTimeout(() => {
        reject(new Error('Completion timeout'))
      }, 5000)
    })
  }

  const emitTokenUpdate = (data) => {
    if (socket && connected) {
      socket.emit('token:update', data)
    }
  }

  const emitActivityUpdate = (data) => {
    if (socket && connected) {
      socket.emit('activity:update', data)
    }
  }

  // Join a live lecture
  const joinLecture = (lectureId) => {
    if (socket && connected) {
      socket.emit('lecture:join', { lectureId })
    }
  }

  // Leave a live lecture
  const leaveLecture = (lectureId) => {
    if (socket && connected) {
      socket.emit('lecture:leave', { lectureId })
      setActiveLecture(null)
      setLectureComments([])
    }
  }

  // Send comment on lecture
  const sendLectureComment = (lectureId, comment) => {
    if (socket && connected) {
      socket.emit('lecture:comment', {
        lectureId,
        comment: { text: comment, timestamp: new Date() }
      })
    }
  }

  // Update lecture progress
  const updateLectureProgress = (lectureId, currentTime, duration) => {
    if (socket && connected) {
      socket.emit('lecture:progress', {
        lectureId,
        currentTime,
        duration,
        percentage: (currentTime / duration) * 100
      })
    }
  }

  // Send reaction to lecture
  const sendLectureReaction = (lectureId, reaction) => {
    if (socket && connected) {
      socket.emit('lecture:reaction', {
        lectureId,
        reaction // e.g., 'thumbsUp', 'fire', 'clap', etc.
      })
    }
  }

  return (
    <WebSocketContext.Provider
      value={{
        socket,
        connected,
        activeLecture,
        lectureViewers,
        lectureComments,
        enrollInCourse,
        completeCourse,
        emitTokenUpdate,
        emitActivityUpdate,
        joinLecture,
        leaveLecture,
        sendLectureComment,
        updateLectureProgress,
        sendLectureReaction
      }}
    >
      {children}
    </WebSocketContext.Provider>
  )
}

export const useWebSocket = () => {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider')
  }
  return context
}
