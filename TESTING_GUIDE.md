# 🎬 Live Streaming Feature - Testing Guide

## Getting Started with Live Lectures

This guide walks you through testing the new live streaming and real-time features.

---

## Step 1: Start the Application

```bash
cd "c:\Users\ANIL\Downloads\SkillSwap--master (2)\SkillSwap--master\skillswap"
npm run dev
```

Wait for both servers to start:
- ✅ Backend: http://localhost:5000
- ✅ Frontend: http://localhost:5173

---

## Step 2: Create Test Accounts

### Browser 1 - Teacher Account
1. Go to http://localhost:5173
2. Click "Register"
3. Fill in details:
   - Name: "John Teacher"
   - Email: teacher@example.com
   - Password: password123
   - Check "I want to teach" checkbox
4. Click "Register"
5. Log in with these credentials

### Browser 2 - Student Account (Incognito/Different Browser)
1. Go to http://localhost:5173 (new incognito window)
2. Click "Register"
3. Fill in details:
   - Name: "Jane Student"
   - Email: student@example.com
   - Password: password123
4. Click "Register"
5. Log in with these credentials

---

## Step 3: Test Real-Time Token Updates

### From Teacher Browser:
1. Go to Dashboard
2. Look at your current token balance (top-right)
3. Note the number (e.g., 1000 tokens)

### From Student Browser:
1. Go to Dashboard
2. Also note your token balance

### Test Sync:
1. In any browser, go to Subscription or Payment page
2. Simulate buying tokens (if payment form exists)
3. Watch the token counter update INSTANTLY
4. Open another tab with your account - it should be synced!

✅ **Token updates happen in real-time via WebSocket**

---

## Step 4: Start a Live Lecture (Teacher)

### From Teacher Browser:
1. Go to "Lectures" or "Dashboard"
2. Find or create a lecture (see seed data)
3. Click on any lecture (e.g., "Introduction to Web Development")
4. You should see a "Start Live Lecture" or "Start Streaming" button
5. Click it

**What happens:**
- Button changes to "🔴 LIVE NOW"
- Timer shows how long you've been live
- View count starts at 0 (waiting for viewers)

---

## Step 5: Join as Viewer (Student)

### From Student Browser:
1. Go to "Lectures" page
2. You should see the lecture is marked as "LIVE" 🔴
3. Click on the lecture
4. The video player loads with your name's reactions

**What happens:**
1. You see the live video player
2. "LIVE" badge appears in top-left
3. Viewer count shows in top-right (should now be 1)
4. Real-time viewer list shows usernames

✅ **Teacher can see viewer count changed from 0 → 1**

---

## Step 6: Test Live Comments

### From Student Browser:
1. Look for the comment input box (usually on the right side)
2. Type a comment: "Great lecture so far!"
3. Press Enter or click Send button
4. Your comment appears in the comment list

### From Teacher Browser:
1. Check the comment section
2. You should see the student's comment appear INSTANTLY
3. No page refresh needed!

✅ **Comments broadcast in real-time**

### Test Multiple Comments:
1. Switch back to student browser
2. Send another comment
3. Watch it appear in teacher's view
4. Repeat with teacher sending comments

---

## Step 7: Test Reactions/Engagement

### From Student Browser:
1. Look for reaction buttons (usually below the video)
2. You should see: 👍 🔥 👏 ❤️
3. Click "🔥" (fire reaction)

### What Happens:
1. A floating fire emoji 🔥 appears on the screen
2. It animates upwards and disappears
3. Teacher also sees the reaction

### Test Multiple Reactions:
1. Click different reactions
2. See multiple emojis floating
3. They appear on both teacher and student views

✅ **Reactions broadcast and animate in real-time**

---

## Step 8: Test Viewer Count Updates

### From Teacher Browser:
1. Note the current viewer count (should be 1)
2. Switch tabs...

### Open a Third Instance (Another Browser/Tab):
1. In a new incognito window, go to login page
2. Create another student account (e.g., "bob@example.com")
3. Login
4. Find the LIVE lecture and click on it

### Back to Teacher Browser:
1. Check the viewer count
2. It should now show 2! 

✅ **Viewer count updates without refresh**

---

## Step 9: Test Progress Tracking

### From Student Browser:
1. Play the video
2. Move the video progress bar (or let it play)
3. The progress gets saved automatically every 5 seconds

### Teacher Analytics:
1. In teacher browser, open lecture settings/analytics
2. You should see viewer statistics:
   - Jane Student: 45% watched
   - Bob Student: 30% watched

✅ **Progress tracked and synced automatically**

---

## Step 10: Test Quality Selection

### From Student Browser:
1. Look for quality dropdown (usually bottom-right of video)
2. Default should be "auto"
3. Click dropdown and select "720p" or "480p"
4. Video quality changes

### From Teacher View:
1. Check analytics
2. You see what quality each viewer is using

✅ **Quality preference tracked per viewer**

---

## Step 11: End the Live Lecture

### From Teacher Browser:
1. Find the "End Lecture" or "Stop Broadcasting" button
2. Click it

### What Happens:
1. Status changes from "🔴 LIVE NOW" to "⚪ NOT LIVE"
2. Video player freezes or shows last frame
3. All students are notified lecture ended

### From Student Browser:
1. You get notification: "Lecture ended"
2. Video becomes unavailable or switches to recorded version
3. Refresh page confirms lecture is offline

✅ **Lecture properly ends and notifies all viewers**

---

## Step 12: View Analytics

### From Teacher Browser:
1. Look for "View Analytics" button
2. Click it to see:
   - Total viewers: 2
   - Total views: ?
   - Average watch time: ?
   - Comments: ?
   - Engagement metrics

### From Student Browser:
1. Go back to lecture page
2. You should see it's no longer live
3. Rating/review options appear

✅ **Analytics collected and displayed**

---

## Testing Checklist

Use this to verify all features work:

- [ ] Real-time token updates across tabs
- [ ] Start live lecture
- [ ] Viewer count updates
- [ ] Comments sync in real-time
- [ ] Reactions animate
- [ ] Multiple viewers see each other
- [ ] Progress tracks automatically
- [ ] Quality selection works
- [ ] End lecture transitions smoothly
- [ ] Analytics show correct data
- [ ] WebSocket reconnects on disconnect
- [ ] Notifications appear

---

## Known Limitations & Notes

1. **Video Playback**
   - The default video URL might be a placeholder
   - You might need to provide actual video URLs
   - HLS streaming requires a compatible video source

2. **Streaming Quality**
   - Bitrates are configurable in onlineLectureService.js
   - Adaptive bitrate requires proper streaming setup

3. **Recording**
   - Automatic recording needs external service (AWS S3, etc.)
   - Can be configured in .env

4. **User Count**
   - Resets when lecture ends
   - Real count shown in analytics

---

## Troubleshooting

### Comments Not Appearing
- Check browser console for errors
- Verify WebSocket is connected
- Try refreshing the page

### Reactions Not Showing
- May need to adjust animation CSS
- Check if jQuery or animations are disabled

### Viewer Count Not Updating
- Ensure both users are authenticated
- Check WebSocket connection status
- Look at network tab for socket.io messages

### Analytics Not Loading
- Verify you're the lecture teacher
- Check API endpoint is responding
- Look for errors in browser console

---

## Advanced Testing

### Test WebSocket Reconnection
1. Open DevTools → Network → WebSocket
2. Right-click socket.io connection
3. Select "Block URL pattern"
4. Keep commenting
5. See connection auto-recover
6. Unblock and verify data syncs

### Test Multiple Concurrent Viewers
1. Open 3-4 browser windows/tabs
2. Each logs in as different user
3. All join same live lecture
4. Test comments from each
5. Verify count shows correctly

### Test Bandwidth Issues
1. Open DevTools → Network → Slow 3G
2. Try streaming video
3. Notice quality automatically drops
4. Switch to 4G to see quality improve

---

## Expected Performance

- Token updates: < 100ms
- comments delivery: < 500ms
- Viewer count update: < 1000ms
- Reaction animation: < 50ms

---

## Next Steps After Testing

1. **Customize Video**
   - Replace placeholder video URLs
   - Set up proper streaming server
   - Configure Cloudinary integration

2. **Deploy**
   - Set up production database
   - Configure HTTPS/WSS
   - Set up CDN for videos
   - Configure rate limiting

3. **Monitor**
   - Set up error logging
   - Monitor WebSocket connections
   - Track streaming quality
   - Analyze viewer engagement

---

**Happy Testing! 🎉**

If you encounter issues, check the console logs and refer to LIVE_STREAMING_GUIDE.md for detailed API documentation.
