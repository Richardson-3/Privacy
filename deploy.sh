#!/bin/bash

# Deployment Script for Private Health Data Sharing Platform
# This script helps you deploy to GitHub and Vercel

echo "🚀 Private Health Data Sharing - Deployment Script"
echo "=================================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null
then
    echo "❌ Git is not installed. Please install Git first."
    echo "   Download from: https://git-scm.com/"
    exit 1
fi

echo "✅ Git is installed"
echo ""

# Check if this is a git repository
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already exists"
fi

echo ""
echo "📝 Adding files to Git..."
git add .

echo ""
echo "💬 Creating commit..."
read -p "Enter commit message (or press Enter for default): " commit_message
if [ -z "$commit_message" ]; then
    commit_message="Deploy: Private Health Data Sharing Platform"
fi

git commit -m "$commit_message"
echo "✅ Commit created"

echo ""
echo "🔗 GitHub Repository Setup"
echo "=========================="
echo ""
echo "Please create a new repository on GitHub:"
echo "1. Go to: https://github.com/new"
echo "2. Repository name: private-health-data-sharing"
echo "3. Make it PUBLIC (for Vercel free tier)"
echo "4. DO NOT initialize with README"
echo "5. Click 'Create repository'"
echo ""
read -p "Press Enter when you've created the repository..."

echo ""
read -p "Enter your GitHub username: " github_username
read -p "Enter repository name (default: private-health-data-sharing): " repo_name
if [ -z "$repo_name" ]; then
    repo_name="private-health-data-sharing"
fi

# Add remote
remote_url="https://github.com/$github_username/$repo_name.git"
echo ""
echo "🔗 Adding remote: $remote_url"

# Check if remote already exists
if git remote | grep -q "origin"; then
    echo "⚠️  Remote 'origin' already exists. Removing it..."
    git remote remove origin
fi

git remote add origin "$remote_url"
echo "✅ Remote added"

echo ""
echo "📤 Pushing to GitHub..."
git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "🎉 Your code is now on GitHub!"
    echo "   Repository: $remote_url"
else
    echo "❌ Failed to push to GitHub"
    echo "   Please check your credentials and try again"
    exit 1
fi

echo ""
echo "🌐 Vercel Deployment"
echo "==================="
echo ""
echo "Next steps to deploy to Vercel:"
echo ""
echo "1. Go to: https://vercel.com/"
echo "2. Sign in with your GitHub account"
echo "3. Click 'Add New Project'"
echo "4. Import your repository: $github_username/$repo_name"
echo "5. Configure:"
echo "   - Framework: Vite"
echo "   - Build Command: cd frontend && npm install && npm run build"
echo "   - Output Directory: frontend/dist"
echo "6. Click 'Deploy'"
echo "7. Wait ~2 minutes"
echo "8. Your site will be live!"
echo ""
echo "📚 For detailed instructions, see: DEPLOYMENT_GUIDE.md"
echo ""
echo "✅ Deployment script complete!"
echo ""
echo "🎉 Congratulations! Your project is ready for Vercel deployment!"

