#!/bin/bash

# Docker Setup Script for Raspberry Pi Control Center
# Run this script to set up the application with Docker

set -e

echo "🐳 Raspberry Pi Control Center Docker Setup"
echo "==========================================="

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

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_status "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    sudo usermod -aG docker $USER
    print_status "Docker installed. Please log out and log back in, or run 'newgrp docker'"
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_status "Installing Docker Compose..."
    sudo apt install -y docker-compose
fi

# Check if this is a Raspberry Pi
if ! grep -q "Raspberry Pi" /proc/device-tree/model 2>/dev/null; then
    print_warning "This doesn't appear to be a Raspberry Pi. Continuing anyway..."
fi

print_status "Setting up project directory..."
PROJECT_DIR="$HOME/raspberry-pi-control-center"
if [ ! -d "$PROJECT_DIR" ]; then
    mkdir -p "$PROJECT_DIR"
fi

cd "$PROJECT_DIR"

print_status "Creating necessary directories..."
mkdir -p data logs ssl

print_status "Setting up environment file..."
if [ ! -f ".env" ]; then
    cat > .env << EOL
# Application Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# GPIO Configuration
GPIO_ENABLED=true

# Security
SESSION_SECRET=$(openssl rand -hex 32)

# Database (if using)
DATABASE_URL="file:./data/dev.db"
EOL
    print_status "Created .env file"
else
    print_warning ".env file already exists"
fi

print_status "Setting up GPIO permissions..."
sudo usermod -a -G gpio $USER

# Create udev rules for GPIO access
sudo tee /etc/udev/rules.d/99-gpio.rules > /dev/null <<EOL
SUBSYSTEM=="gpio", KERNEL=="gpiochip*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys/class/gpio/export /sys/class/gpio/unexport ; chmod 220 /sys/class/gpio/export /sys/class/gpio/unexport'"
SUBSYSTEM=="gpio", KERNEL=="gpio*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys%p/direction /sys%p/edge /sys%p/value ; chmod 660 /sys%p/direction /sys%p/edge /sys%p/value'"
EOL

sudo udevadm control --reload-rules
sudo udevadm trigger

print_status "Building Docker image..."
docker-compose build

print_status "Starting containers..."
docker-compose up -d

print_status "Checking container status..."
sleep 5
if docker-compose ps | grep -q "Up"; then
    print_status "✅ Containers started successfully!"
else
    print_error "❌ Containers failed to start"
    docker-compose logs
    exit 1
fi

print_status "Getting IP address..."
ip_address=$(hostname -I | awk '{print $1}')

print_status "🎉 Docker setup completed successfully!"
echo ""
echo "=================================="
echo "📋 Access Information:"
echo "   Local access: http://localhost:3000"
echo "   Network access: http://$ip_address:3000"
echo "   Via Nginx: http://$ip_address"
echo ""
echo "🔧 Management Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop containers: docker-compose down"
echo "   Restart containers: docker-compose restart"
echo "   Update: docker-compose pull && docker-compose up -d"
echo ""
echo "📁 Project location: $PROJECT_DIR"
echo "=================================="

print_warning "⚠️  You may need to reboot for GPIO permissions to take effect"
read -p "Reboot now? (y/N): " reboot_now
if [[ $reboot_now =~ ^[Yy]$ ]]; then
    print_status "Rebooting system..."
    sudo reboot
else
    print_status "Setup complete! Remember to reboot if GPIO controls don't work."
fi