# SkillSwap Live Streaming & Real-Time Updates Guide

## New Features Added

### 1. Real-Time WebSocket Communication
- **Enhanced socket handler** with live lecture streaming support
- **Automatic token updates** across all user tabs/devices
- **Activity logging** with real-time synchronization
- **Course enrollment/completion** tracking via WebSocket

### 2. Online Lecture Video Streaming
- **Live lecture broadcasting** with real-time viewer tracking
- **HLS/DASH streaming support** for adaptive quality playback
- **Viewer analytics** including watch time, engagement metrics
- **Recording integration** for on-demand playback after live session ends

### 3. Real-Time Lecture Interactions
- **Live chat/comments** on lectures with instant delivery
- **Engagement reactions** (👍 fire, clap, heart) to show enthusiasm
- **Viewer count updates** showing live audience size
- **Progress tracking** for both live and on-demand lectures
- **Quality selection** for optimal viewing experience

### 4. Teacher Dashboard Features
- **Start/End live lectures** with one click
- **Real-time analytics** including viewer count, watch time, engagement
- **Streaming URL generation** for integration with streaming platforms
- **Session recording** capabilities for future on-demand viewing

## Architecture

### Backend Components

#### WebSocket Handler (`/backend/websocket/socketHandler.js`)
```javascript
// Features:
- Authentication-based socket connection
- User-specific rooms for token/activity updates
- Lecture-specific rooms for viewer synchronization
- Real-time comment broadcasting
- Progress tracking and reactions
```

#### Online Lecture Service (`/backend/services/onlineLectureService.js`)
```javascript
// Features:
- Start/end live lectures
- Generate streaming URLs (HLS/DASH/RTMP)
- Fetch analytics and engagement metrics
- Handle lecture recording
- Viewer quality management
```

#### Live Stream Controller (`/backend/controllers/liveStreamController.js`)
```javascript
// Endpoints:
POST   /api/live/:lectureId/start          - Start live lecture
POST   /api/live/:lectureId/end            - End live lecture
GET    /api/live/:lectureId/stream         - Get streaming URL
GET    /api/live/:lectureId/status         - Get lecture status
GET    /api/live/:lectureId/analytics      - Fetch analytics
POST   /api/live/:lectureId/recording      - Upload recording
GET    /api/live/:lectureId/progress       - Update viewer progress
GET    /api/live/:lectureId/viewers/stats  - Get viewer statistics
```

#### Live Stream Routes (`/backend/routes/liveStreamRoutes.js`)
All routes require authentication middleware

### Frontend Components

#### WebSocketContext (`/frontend/src/context/WebSocketContext.jsx`)
Enhanced with live lecture methods:
```javascript
- joinLecture(lectureId)
- leaveLecture(lectureId)
- sendLectureComment(lectureId, comment)
- updateLectureProgress(lectureId, currentTime, duration)
- sendLectureReaction(lectureId, reaction)
```

#### LiveLectureViewer Component (`/frontend/src/components/LiveLectureViewer.jsx`)
- Full-screen or embedded video player
- Real-time comment section with auto-update
- Live viewer count display
- Quality selection dropdown
- Reaction buttons with floating display
- Progress tracking

#### TeacherLiveStream Component (`/frontend/src/components/TeacherLiveStream.jsx`)
- Start/End live lecture controls
- Streaming URL display for sharing
- Real-time analytics dashboard
  - Total viewers
  - Total views
  - Average watch time
  - Comment count
- Viewer engagement visualization

## How to Use

### Running the Project

```bash
# Install all dependencies
npm run install-all

# Run both backend and frontend in development
npm run dev

# Or run separately:
npm run backend    # Terminal 1
npm run frontend   # Terminal 2
```

### Starting a Live Lecture (Teacher)

1. Navigate to your lecture dashboard
2. Click "Start Lecture" button
3. Share the streaming URL with students
4. Monitor live analytics and engagement
5. Click "End Lecture" when finished

### Joining a Live Lecture (Student)

1. Click on a live lecture from the dashboard
2. Video player opens with real-time features enabled
3. See live viewer count in top-right
4. Post comments in the comment section
5. Use reaction buttons to show engagement
6. Watch progress is automatically tracked

### API Integration Examples

#### Start a Live Lecture
```bash
curl -X POST http://localhost:5000/api/live/123/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

#### Get Streaming URL
```bash
curl http://localhost:5000/api/live/123/stream?format=hls \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Update Viewer Progress
```bash
curl -X POST http://localhost:5000/api/live/123/progress \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentTime": 120,
    "duration": 3600,
    "quality": "720p"
  }'
```

#### Fetch Lecture Analytics
```bash
curl http://localhost:5000/api/live/123/analytics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## WebSocket Events

### Server → Client Events
- `lecture:viewers:update` - Viewer count changed
- `lecture:new:comment` - New comment posted
- `lecture:progress:update` - Viewer progress updated
- `lecture:reaction` - Reaction received
- `lecture:joined` - Confirmation of joining lecture
- `lecture:ended` - Lecture ended notification
- `token:updated` - Token balance changed
- `activity:updated` - Activity log updated

### Client → Server Events
- `lecture:join` - Join a lecture stream
- `lecture:leave` - Leave a lecture stream
- `lecture:comment` - Post a comment
- `lecture:progress` - Update watch progress
- `lecture:reaction` - Send a reaction
- `course:enroll` - Enroll in a course
- `course:complete` - Complete a course

## Environment Variables

Add to `.env`:
```
# Streaming Configuration
STREAMING_BASE_URL=https://stream.example.com
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: AWS S3 for Recording Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=skillswap-videos
AWS_REGION=ap-south-1
```

## Future Enhancements

1. **Screen Share & Whiteboard**
   - Teachers can share screen during lectures
   - Interactive whiteboard for annotations
   - Drawing tools for visual explanations

2. **HLS/DASH Streaming**
   - Adaptive bitrate streaming
   - Automatic quality adjustment
   - HDR support

3. **Recording & Playback**
   - Automatic lecture recording
   - Replay with progress resume
   - Clip creation for highlights

4. **Advanced Analytics**
   - Heatmaps of viewer engagement
   - Dropout analytics
   - Viewer demographics

5. **Live Engagement Features**
   - Polls and quizzes during lectures
   - Q&A section with voting
   - Live transcription
   - Chat moderation tools

6. **Networking**
   - Peer connections for screen sharing
   - WebRTC for direct streaming
   - Bandwidth optimization

## Troubleshooting

### WebSocket Connection Failed
1. Check if backend is running on port 5000
2. Verify `.env` has correct `FRONTEND_URL`
3. Check browser console for connection errors
4. Ensure CORS is configured correctly

### Video Not Playing
1. Verify streaming URL is accessible
2. Check if lecture is actually live
3. Verify HLS player compatibility
4. Check network requests in browser DevTools

### Comments Not Appearing
1. Ensure WebSocket is connected
2. Check browser console for errors
3. Verify user is authenticated
4. Check server logs for errors

### Analytics Not Loading
1. Verify user is the lecture teacher
2. Check API permissions
3. Ensure lecture exists
4. Check network tab in DevTools

## Database Schema

### New Columns Added to Lectures Table
- `isLive` (BOOLEAN) - Current live status
- `startTime` (DATETIME) - When lecture started
- `endTime` (DATETIME) - When lecture ended
- `recordedDuration` (INTEGER) - Duration in seconds
- `isRecorded` (BOOLEAN) - If recorded

### VideoProgress Table (used for tracking)
- `userId` - Viewer ID
- `videoId` - Lecture ID
- `currentTime` - How far they watched
- `watchedPercentage` - Percentage watched
- `lastWatchedAt` - Last time they watched
- `quality` - Video quality watched

## Support

For issues or questions:
1. Check console logs for error messages
2. Review server logs in terminal
3. Check network tab in browser DevTools
4. Review this documentation
5. Create an issue on GitHub with:
   - Error message
   - Steps to reproduce
   - Server logs
   - Browser console errors
