#!/bin/bash
# SkillSwap - Quick Start Script
# Run this script to set up and start the project

echo "🚀 SkillSwap - Quick Start"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js is installed"
echo "📦 Node version: $(node --version)"
echo "📦 npm version: $(npm --version)"
echo ""

# Navigate to project directory
cd "$(dirname "$0")" || exit

echo "📂 Current directory: $(pwd)"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📥 Installing root dependencies..."
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo "📥 Installing backend dependencies..."
    cd backend
    npm install
    cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📥 Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

echo ""
echo "✅ All dependencies installed!"
echo ""
echo "🎯 Choose how to start the project:"
echo ""
echo "Option 1: Start both frontend & backend together"
echo "  Command: npm run dev"
echo ""
echo "Option 2: Start backend only"
echo "  Command: npm run backend"
echo ""
echo "Option 3: Start frontend only"
echo "  Command: npm run frontend"
echo ""
echo "======================================"
echo "📝 .env file is configured"
echo "🗄️ Database: SQLite (database/skillswap.db)"
echo "🌐 Backend: http://localhost:5000"
echo "🌐 Frontend: http://localhost:5173"
echo ""
echo "Run 'npm run dev' to get started!"
echo "======================================"
