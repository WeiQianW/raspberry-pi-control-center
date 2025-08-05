#!/bin/bash

# Raspberry Pi Control Center Setup Script
# Run this script on your Raspberry Pi to set up the application

set -e

echo "🍓 Raspberry Pi Control Center Setup"
echo "=================================="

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

# Check if this is a Raspberry Pi
if ! grep -q "Raspberry Pi" /proc/device-tree/model 2>/dev/null; then
    print_warning "This doesn't appear to be a Raspberry Pi. Continuing anyway..."
fi

print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

print_status "Installing essential packages..."
sudo apt install -y git curl build-essential

print_status "Setting up Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

print_status "Verifying Node.js installation..."
node_version=$(node --version)
npm_version=$(npm --version)
print_status "Node.js: $node_version"
print_status "npm: $npm_version"

print_status "Installing global TypeScript tools..."
sudo npm install -g typescript tsx

print_status "Configuring system settings..."
read -p "Enter hostname (default: raspberrypi-control): " hostname
hostname=${hostname:-raspberrypi-control}
sudo hostnamectl set-hostname "$hostname"

# Configure timezone
print_status "Configuring timezone..."
sudo timedatectl set-timezone "$(cat /etc/timezone)"

print_status "Enabling SSH..."
sudo systemctl enable ssh
sudo systemctl start ssh

print_status "Setting up project directory..."
cd ~
if [ -d "raspberry-pi-control-center" ]; then
    print_warning "Project directory already exists. Removing..."
    rm -rf raspberry-pi-control-center
fi

print_status "Please provide your project repository URL:"
read -p "Git repository URL (or press Enter to skip git setup): " repo_url

if [ -n "$repo_url" ]; then
    print_status "Cloning repository..."
    git clone "$repo_url" raspberry-pi-control-center
else
    print_warning "No repository URL provided. You'll need to manually copy the project files."
    mkdir -p raspberry-pi-control-center
fi

cd raspberry-pi-control-center

print_status "Installing Node.js dependencies..."
npm install

print_status "Setting up environment variables..."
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
DATABASE_URL="file:./dev.db"
EOL
    print_status "Created .env file with random session secret"
else
    print_warning ".env file already exists"
fi

print_status "Building the application..."
npm run build

print_status "Setting up GPIO permissions..."
sudo usermod -a -G gpio $USER

# Create udev rules for GPIO access
sudo tee /etc/udev/rules.d/99-gpio.rules > /dev/null <<EOL
SUBSYSTEM=="gpio", KERNEL=="gpiochip*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys/class/gpio/export /sys/class/gpio/unexport ; chmod 220 /sys/class/gpio/export /sys/class/gpio/unexport'"
SUBSYSTEM=="gpio", KERNEL=="gpio*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys%p/direction /sys%p/edge /sys%p/value ; chmod 660 /sys%p/direction /sys%p/edge /sys%p/value'"
EOL

sudo udevadm control --reload-rules
sudo udevadm trigger

print_status "Creating systemd service..."
sudo tee /etc/systemd/system/raspberry-pi-control.service > /dev/null <<EOL
[Unit]
Description=Raspberry Pi Control Center
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOST=0.0.0.0

[Install]
WantedBy=multi-user.target
EOL

print_status "Enabling and starting service..."
sudo systemctl daemon-reload
sudo systemctl enable raspberry-pi-control
sudo systemctl start raspberry-pi-control

print_status "Checking service status..."
sleep 2
if sudo systemctl is-active --quiet raspberry-pi-control; then
    print_status "✅ Service started successfully!"
else
    print_error "❌ Service failed to start. Checking logs..."
    sudo journalctl -u raspberry-pi-control --no-pager -n 20
    exit 1
fi

print_status "Installing optional Nginx reverse proxy..."
read -p "Install Nginx reverse proxy? (y/N): " install_nginx
if [[ $install_nginx =~ ^[Yy]$ ]]; then
    sudo apt install -y nginx
    
    sudo tee /etc/nginx/sites-available/raspberry-pi-control > /dev/null <<EOL
server {
    listen 80;
    server_name _;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOL

    sudo ln -sf /etc/nginx/sites-available/raspberry-pi-control /etc/nginx/sites-enabled/
    sudo rm -f /etc/nginx/sites-enabled/default
    
    if sudo nginx -t; then
        sudo systemctl restart nginx
        sudo systemctl enable nginx
        print_status "✅ Nginx configured successfully!"
    else
        print_error "❌ Nginx configuration failed. Skipping..."
    fi
fi

print_status "Configuring firewall..."
sudo apt install -y ufw
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

print_status "Getting IP address..."
ip_address=$(hostname -I | awk '{print $1}')
print_status "🎉 Setup completed successfully!"
echo ""
echo "=================================="
echo "📋 Access Information:"
echo "   Local access: http://localhost:3000"
echo "   Network access: http://$ip_address:3000"
if [[ $install_nginx =~ ^[Yy]$ ]]; then
    echo "   Via Nginx: http://$ip_address"
fi
echo ""
echo "🔧 Management Commands:"
echo "   View logs: sudo journalctl -u raspberry-pi-control -f"
echo "   Restart service: sudo systemctl restart raspberry-pi-control"
echo "   Stop service: sudo systemctl stop raspberry-pi-control"
echo ""
echo "📁 Project location: $(pwd)"
echo "=================================="

print_warning "⚠️  You may need to reboot for GPIO permissions to take effect"
read -p "Reboot now? (y/N): " reboot_now
if [[ $reboot_now =~ ^[Yy]$ ]]; then
    print_status "Rebooting system..."
    sudo reboot
else
    print_status "Setup complete! Remember to reboot if GPIO controls don't work."
fi