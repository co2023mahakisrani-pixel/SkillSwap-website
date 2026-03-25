# 🚀 SkillSwap Deployment Guide - Final Day (FREE OPTIONS)

**Status**: ✅ GitHub Push Complete  
**Repo**: https://github.com/co2023mahakisrani-pixel/SkillSwap-website  
**Author**: Mahak Israni (n co2023.mahak.israni@ves.ac.in)

---

## ⚡ QUICK DEPLOYMENT OPTIONS (Recommended for Demo/Submission)

### Option 1: **Render.com** (BEST FREE OPTION) ⭐⭐⭐

#### Step 1: Sign Up
1. Go to https://render.com
2. Click "Sign Up" → Use GitHub to sign up
3. Connect your GitHub account

#### Step 2: Deploy Backend
1. Click "New +" → "Web Service"
2. Connect your GitHub repo: `SkillSwap-website`
3. Fill in details:
   ```
   Name: skillswap-backend
   Environment: Node
   Build Command: cd backend && npm install
   Start Command: cd backend && npm start
   ```
4. Click "Create Web Service"
5. Go to "Environment" tab → Add these variables:
   ```
   PORT=10000
   NODE_ENV=production
   FRONTEND_URL=https://skillswap-frontend.onrender.com
   DB_PATH=./database/skillswap.db
   JWT_SECRET=your_jwt_secret_key_here
   ```
6. Deploy will start automatically ✅

#### Step 3: Deploy Frontend
1. Click "New +" → "Static Site"
2. Connect same GitHub repo
3. Fill in:
   ```
   Name: skillswap-frontend
   Publish Directory: frontend/dist
   Build Command: cd frontend && npm install && npm run build
   ```
4. Go to "Environment" tab → Add:
   ```
   VITE_API_URL=https://skillswap-backend.onrender.com
   ```
5. Click "Create Static Site" ✅

**Deployment Time**: 5-10 minutes  
**Cost**: FREE ✅  
**Performance**: Good enough for demo/submission

---

### Option 2: **Vercel + Render** (ALTERNATIVE)

#### Deploy Frontend on Vercel
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Select your repo
5. Set build settings:
   ```
   Build Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   ```
6. Add Environment Variables:
   ```
   VITE_API_URL=https://skillswap-backend.onrender.com
   ```
7. Click "Deploy" ✅

**Frontend URL**: https://skillswap-frontend.vercel.app  
**Backend URL**: Use Render.com (from Option 1)

---

### Option 3: **Railway.app** (EASY)

1. Go to https://railway.app
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repo
5. Railway auto-detects `package.json` → Auto deploys! ✅
6. Add environment variables in dashboard
7. Done! 🎉

---

## 🔧 For Submission Today - DO THIS:

### If You Want Working Demo by Tonight:

**Choose Render.com** (takes only 10 mins):

```
1. Sign up at render.com (5 mins)
2. Deploy backend (3 mins)
3. Deploy frontend (3 mins)
4. Test links (1 min)
```

**Total Time**: 15 minutes ✅

---

## 📝 GitHub README (Add this) ⬇️

Create `GITHUB_DEPLOYMENT.md` in root:

```markdown
# SkillSwap - Peer-to-Peer Learning Platform

## Live Demo
- **Frontend**: [Coming Soon]
- **Backend API**: [Coming Soon]

## Features
✅ Real-time token updates via WebSocket
✅ Live lecture streaming with HLS
✅ Real-time comments & reactions
✅ Teacher dashboard with analytics
✅ Student viewer with quality selection
✅ Progress tracking & recording

## Quick Start

### Local Development
\`\`\`bash
npm run install-all
npm run dev
\`\`\`

Visit: http://localhost:5173

### Deployment
See DEPLOYMENT.md for Render.com, Vercel, Railway, Heroku options.

## Tech Stack
- **Backend**: Node.js + Express + Socket.io + SQLite
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Database**: SQLite (can upgrade to PostgreSQL in production)
- **Real-time**: WebSocket via Socket.io
- **Streaming**: HLS/DASH

## Project Structure
\`\`\`
skillswap/
├── backend/          (Express.js API server)
├── frontend/         (React SPA)
├── database/         (SQLite DB)
└── docs/            (Guides & documentation)
\`\`\`

## Key Files
- `PROJECT_COMPLETE.md` - Complete feature overview
- `LIVE_STREAMING_GUIDE.md` - Streaming API docs
- `TESTING_GUIDE.md` - How to test features
- `.env.example` - Environment template

## Author
**Mahak Israni** - n co2023.mahak.israni@ves.ac.in

## License
MIT
\`\`\`
```

---

## 🎯 EXACT STEPS FOR TODAY (Copy-Paste):

### Step 1: Go to Render.com
```
https://render.com → Sign Up with GitHub
```

### Step 2: Backend Service
```
New → Web Service
Select: SkillSwap-website repo
Name: skillswap-backend
Build: cd backend && npm install
Start: cd backend && npm start
Add ENV:
  FRONTEND_URL=https://skillswap-frontend.onrender.com
```

### Step 3: Frontend Service
```
New → Static Site
Select: SkillSwap-website repo
Name: skillswap-frontend
Publish: frontend/dist
Build: cd frontend && npm install && npm run build
Add ENV:
  VITE_API_URL=https://skillswap-backend.onrender.com
```

### Step 4: Wait 10 minutes
Let it build and deploy...

### Step 5: Test
```
Open: https://skillswap-frontend.onrender.com
Register → Login → Start Live Lecture
```

---

## ⚠️ IMPORTANT NOTES

### Database
- Currently SQLite (file-based)
- Works for demo/testing ✅
- For production, upgrade to PostgreSQL:
  - Render has free PostgreSQL tier
  - Just change DB connection in backend

### Environment Variables
All required in `.env`:
```
PORT=10000                    (Render assigns port)
NODE_ENV=production
FRONTEND_URL=your_frontend_url
DB_PATH=./database/skillswap.db
JWT_SECRET=change_this_in_production
CLOUDINARY_CLOUD_NAME=dbqsyh0v0
CLOUDINARY_API_KEY=979571527721565
```

### Free Plan Limitations
- **Render**: 750 free hours/month (plenty for demo)
- **Vercel**: Unlimited static hosting
- **Railway**: Free tier, usage-based

### Scaling Up Later
When going to production:
1. Switch SQLite → PostgreSQL
2. Use Cloudinary for videos (already configured)
3. Enable HTTPS (auto on Render/Vercel)
4. Add rate limiting
5. Set up monitoring

---

## 🆘 Deployment Troubleshooting

### "Build Failed"
→ Check build logs in Render dashboard
→ Usually missing dependencies
→ Run `npm install` locally first

### "Cannot connect to backend"
→ Check VITE_API_URL matches backend URL
→ Verify backend environment variables
→ Test: `curl https://your-backend-url/health`

### "Database error"
→ SQLite auto-created on first run
→ Check file permissions
→ Or use Render's PostgreSQL

### "WebSocket connection failed"
→ Check WSS (WebSocket Secure) is enabled
→ Render.com supports WSS out of box ✅
→ Verify JWT_SECRET is set

---

## ✅ Verification Checklist

- [ ] GitHub repo has all files
- [ ] Backend deploys without errors
- [ ] Frontend builds successfully
- [ ] Can access frontend URL
- [ ] Can register & login
- [ ] WebSocket connects (check browser console)
- [ ] Can start live lecture
- [ ] Can join as viewer
- [ ] Comments work real-time
- [ ] Reactions appear
- [ ] Analytics show data

---

## 📊 Final Submission Checklist

For your college/submission:

1. ✅ Project runs locally
   ```bash
   npm run dev
   ```

2. ✅ GitHub repo is public
   ```
   https://github.com/co2023mahakisrani-pixel/SkillSwap-website
   ```

3. ✅ Deployed and working
   ```
   https://skillswap-frontend.onrender.com
   ```

4. ✅ Documentation complete
   - README.md ✅
   - LIVE_STREAMING_GUIDE.md ✅
   - PROJECT_COMPLETE.md ✅
   - TESTING_GUIDE.md ✅

5. ✅ Features working
   - Real-time updates ✅
   - Live streaming ✅
   - Comments & reactions ✅
   - Analytics ✅

---

## 🎓 What to Tell Your Professor

**"SkillSwap is a full-stack peer-to-peer learning platform with:**

- **Real-time Features**: WebSocket-based instant updates for tokens, activities, and engagement
- **Live Streaming**: Teachers can broadcast lectures with HLS streaming, students watch with quality selection
- **Interactive**: Real-time comments, emoji reactions, viewer count updates
- **Analytics**: Teacher dashboard shows engagement metrics, watch time, viewer stats
- **Scalable**: Deployed on Render.com, uses SQLite (upgradeable to PostgreSQL)
- **Modern Tech Stack**: React + Node.js + Express + Socket.io"

---

## 🚀 PUSH LIVE TODAY - YOU'VE GOT THIS! 💪

Any issues? Check:
1. Browser console for errors
2. Render dashboard logs
3. GitHub files are uploaded
4. Environment variables are set

**Good Luck! 🎉**

---

*Created: March 25, 2026*  
*Author: Mahak Israni*  
*Email: n co2023.mahak.israni@ves.ac.in*
