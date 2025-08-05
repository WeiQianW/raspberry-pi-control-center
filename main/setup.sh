#!/bin/bash

# 🚀 Raspberry Pi Control Center Setup Script
# Run this after copying your application files

set -e

echo "🚀 Setting up Raspberry Pi Control Center..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project directory."
    exit 1
fi

print_status "Installing Node.js dependencies..."
npm install

print_status "Building the application..."
npm run build

print_status "Setting up database (if using)..."
if command -v npx &> /dev/null && [ -f "prisma/schema.prisma" ]; then
    npx prisma generate
    npx prisma db push
fi

print_status "Reloading systemd daemon..."
sudo systemctl daemon-reload

print_status "Enabling service to start on boot..."
sudo systemctl enable raspberry-pi-control

print_status "Starting the service..."
sudo systemctl start raspberry-pi-control

print_status "Checking service status..."
sleep 3
if sudo systemctl is-active --quiet raspberry-pi-control; then
    print_status "✅ Service started successfully!"
else
    print_error "❌ Service failed to start"
    echo "Checking logs..."
    sudo journalctl -u raspberry-pi-control --no-pager -n 20
    exit 1
fi

# Get IP address
IP_ADDRESS=$(hostname -I | awk '{print $1}')

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Access Information:"
echo "   Local: http://localhost"
echo "   Network: http://$IP_ADDRESS"
echo ""
echo "🔧 Management Commands:"
echo "   View logs:     ./logs.sh"
echo "   Update app:    ./update.sh"
echo "   Restart:       ./restart.sh"
echo "   Service:       sudo systemctl status raspberry-pi-control"
echo ""
echo "🍓 Enjoy your Raspberry Pi Control Center!"