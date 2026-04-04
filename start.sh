#!/bin/bash

echo "=========================================="
echo "RainShield Phase 2 - Quick Start"
echo "=========================================="
echo ""

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js not found. Please install Node.js 14+ first."
    exit 1
fi

echo "Starting RainShield Phase 2 Backend..."
echo ""

# Navigate to directory
cd /Users/harishu/Desktop/guidewire

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    echo ""
fi

# Start backend
echo "Starting server on http://localhost:3000"
echo ""
npm start &
SERVER_PID=$!

# Give server time to start
sleep 2

echo ""
echo "=========================================="
echo "Backend is running!"
echo "=========================================="
echo ""
echo "Open this file in your browser:"
echo "file:///Users/harishu/Desktop/guidewire/index.html"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Keep script running
wait $SERVER_PID
