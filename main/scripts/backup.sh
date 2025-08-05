#!/bin/bash

# Raspberry Pi Control Center Backup Script
# Run this script to backup the application

set -e

echo "💾 Raspberry Pi Control Center Backup"
echo "===================================="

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

# Configuration
PROJECT_DIR="$HOME/raspberry-pi-control-center"
BACKUP_DIR="$HOME/backups"
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_NAME="raspberry-pi-control-$DATE"
BACKUP_FILE="$BACKUP_DIR/$BACKUP_NAME.tar.gz"

# Check if project directory exists
if [ ! -d "$PROJECT_DIR" ]; then
    print_error "Project directory not found: $PROJECT_DIR"
    exit 1
fi

# Create backup directory
mkdir -p "$BACKUP_DIR"

print_status "Creating backup: $BACKUP_FILE"

# Create backup
cd "$PROJECT_DIR"
tar -czf "$BACKUP_FILE" \
    --exclude=node_modules \
    --exclude=.next \
    --exclude=*.log \
    --exclude=backup-*.tar.gz \
    .

# Backup service file
if [ -f "/etc/systemd/system/raspberry-pi-control.service" ]; then
    print_status "Backing up systemd service..."
    sudo cp "/etc/systemd/system/raspberry-pi-control.service" "$BACKUP_DIR/$BACKUP_NAME.service"
fi

# Backup nginx configuration
if [ -f "/etc/nginx/sites-available/raspberry-pi-control" ]; then
    print_status "Backing up nginx configuration..."
    sudo cp "/etc/nginx/sites-available/raspberry-pi-control" "$BACKUP_DIR/$BACKUP_NAME.nginx"
fi

# Backup environment file
if [ -f ".env" ]; then
    print_status "Backing up environment file..."
    cp ".env" "$BACKUP_DIR/$BACKUP_NAME.env"
fi

# Calculate backup size
BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)

print_status "✅ Backup completed successfully!"
echo ""
echo "📋 Backup Details:"
echo "   File: $BACKUP_FILE"
echo "   Size: $BACKUP_SIZE"
echo "   Location: $BACKUP_DIR"
echo ""

# List recent backups
print_status "Recent backups:"
ls -lah "$BACKUP_DIR"/*.tar.gz | tail -5

# Optional: Upload to remote storage
read -p "Upload backup to remote server? (y/N): " upload_remote
if [[ $upload_remote =~ ^[Yy]$ ]]; then
    read -p "Remote server (user@host): " remote_server
    read -p "Remote path: " remote_path
    
    if [ -n "$remote_server" ] && [ -n "$remote_path" ]; then
        print_status "Uploading to remote server..."
        scp "$BACKUP_FILE" "$remote_server:$remote_path/"
        print_status "✅ Remote backup completed!"
    fi
fi

# Optional: Clean old backups
read -p "Clean backups older than 30 days? (y/N): " clean_old
if [[ $clean_old =~ ^[Yy]$ ]]; then
    print_status "Cleaning old backups..."
    find "$BACKUP_DIR" -name "*.tar.gz" -mtime +30 -delete
    print_status "✅ Old backups cleaned!"
fi

print_status "🎉 Backup process completed!"