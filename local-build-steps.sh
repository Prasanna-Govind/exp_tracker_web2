#!/bin/bash
# Local Capacitor Build Steps

echo "🚀 Building Expense Tracker for Android..."

# Step 1: Install dependencies
echo "📦 Installing dependencies..."
npm install

# Step 2: Build Next.js app
echo "🔨 Building Next.js app..."
npm run build

# Step 3: Initialize Capacitor (only run once)
echo "⚡ Initializing Capacitor..."
npx cap init "Expense Tracker" "com.yourname.expensetracker" --web-dir=out

# Step 4: Add Android platform
echo "📱 Adding Android platform..."
npx cap add android

# Step 5: Sync web assets
echo "🔄 Syncing assets..."
npx cap sync android

# Step 6: Open in Android Studio
echo "🎯 Opening Android Studio..."
npx cap open android

echo "✅ Done! Build your APK in Android Studio"
