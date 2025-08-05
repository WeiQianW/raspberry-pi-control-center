#!/bin/bash

# Raspberry Pi Control Center Update Script
# Run this script to update the application

set -e

echo "🔄 Raspberry Pi Control Center Update"
echo "====================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
    print_error "This script should not be run as root"
    exit 1
fi

# Check if project directory exists
PROJECT_DIR="$HOME/raspberry-pi-control-center"
if [ ! -d "$PROJECT_DIR" ]; then
    print_error "Project directory not found: $PROJECT_DIR"
    exit 1
fi

cd "$PROJECT_DIR"

print_status "Stopping service..."
sudo systemctl stop raspberry-pi-control

print_status "Creating backup..."
BACKUP_FILE="backup-$(date +%Y%m%d-%H%M%S).tar.gz"
tar -czf "$BACKUP_FILE" \
    --exclude=node_modules \
    --exclude=.next \
    --exclude=*.log \
    .

print_status "Pulling latest changes..."
git pull origin main

print_status "Installing dependencies..."
npm install

print_status "Building application..."
npm run build

print_status "Starting service..."
sudo systemctl start raspberry-pi-control

print_status "Checking service status..."
sleep 3
if sudo systemctl is-active --quiet raspberry-pi-control; then
    print_status "✅ Update completed successfully!"
else
    print_error "❌ Service failed to start after update"
    print_status "Restoring from backup..."
    tar -xzf "$BACKUP_FILE"
    npm install
    npm run build
    sudo systemctl start raspberry-pi-control
    print_error "Update failed. Original version restored."
    exit 1
fi

print_status "📋 Update Summary:"
echo "   Backup created: $BACKUP_FILE"
echo "   Service status: $(sudo systemctl is-active raspberry-pi-control)"
echo "   Project location: $PROJECT_DIR"
echo ""
print_status "✨ Your Raspberry Pi Control Center has been updated!"