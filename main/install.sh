#!/bin/bash

# 🍓 Raspberry Pi Control Center - One-Click Installer
# The easiest way to set up your Raspberry Pi Control Center
# 
# Usage: curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_step() {
    echo -e "${BLUE}[→]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_header() {
    echo -e "${PURPLE}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                🍓 Raspberry Pi Control Center               ║"
    echo "║                     One-Click Installer                     ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

print_footer() {
    echo -e "${CYAN}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                    Installation Complete!                   ║"
    echo "║           🎉 Your Pi is ready to control! 🎉                ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
    print_error "Please don't run this script as root. Run it as your regular user."
    exit 1
fi

# Print header
print_header

# Welcome message
echo "Welcome to the Raspberry Pi Control Center installer!"
echo "This script will automatically set up everything you need."
echo ""

# Check if this is a Raspberry Pi
if ! grep -q "Raspberry Pi" /proc/device-tree/model 2>/dev/null; then
    print_warning "This doesn't appear to be a Raspberry Pi, but we'll continue anyway..."
fi

# Get project directory
PROJECT_DIR="$HOME/raspberry-pi-control-center"
SERVICE_NAME="raspberry-pi-control"

print_step "Checking system requirements..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_status "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    NODE_VERSION=$(node --version)
    print_status "Node.js already installed: $NODE_VERSION"
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install Node.js first."
    exit 1
fi

print_step "Updating system packages..."
sudo apt-get update -qq
sudo apt-get upgrade -y -qq

print_step "Installing essential packages..."
sudo apt-get install -y -qq git curl build-essential nginx ufw

print_step "Setting up project directory..."
if [ -d "$PROJECT_DIR" ]; then
    print_warning "Project directory already exists. Removing old version..."
    rm -rf "$PROJECT_DIR"
fi

mkdir -p "$PROJECT_DIR"
cd "$PROJECT_DIR"

print_step "Downloading application files..."
# Since we can't actually download from a repo in this demo,
# we'll create a placeholder for the user to copy files
cat > README.md << 'EOF'
# Raspberry Pi Control Center

Please copy your application files into this directory.
You can get them from your development machine or repository.

After copying files, run: ./setup.sh
EOF

print_step "Setting up environment configuration..."
cat > .env << EOF
# Raspberry Pi Control Center Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# GPIO Configuration
GPIO_ENABLED=true

# Security
SESSION_SECRET=$(openssl rand -hex 32)

# Database
DATABASE_URL="file:./data/dev.db"

# Application Name
APP_NAME="Raspberry Pi Control Center"
EOF

print_status "Environment configuration created"

print_step "Setting up GPIO permissions..."
sudo usermod -a -G gpio $USER

# Create udev rules for GPIO access
sudo tee /etc/udev/rules.d/99-gpio.rules > /dev/null << 'EOF' 2>/dev/null
SUBSYSTEM=="gpio", KERNEL=="gpiochip*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys/class/gpio/export /sys/class/gpio/unexport ; chmod 220 /sys/class/gpio/export /sys/class/gpio/unexport'"
SUBSYSTEM=="gpio", KERNEL=="gpio*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys%p/direction /sys%p/edge /sys%p/value ; chmod 660 /sys%p/direction /sys%p/edge /sys%p/value'"
EOF

sudo udevadm control --reload-rules 2>/dev/null || true
sudo udevadm trigger 2>/dev/null || true

print_step "Creating systemd service..."
sudo tee /etc/systemd/system/$SERVICE_NAME.service > /dev/null << EOF
[Unit]
Description=Raspberry Pi Control Center
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$PROJECT_DIR
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOST=0.0.0.0

[Install]
WantedBy=multi-user.target
EOF

print_step "Configuring Nginx reverse proxy..."
sudo tee /etc/nginx/sites-available/$SERVICE_NAME > /dev/null << EOF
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
EOF

sudo ln -sf /etc/nginx/sites-available/$SERVICE_NAME /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

print_step "Configuring firewall..."
sudo ufw --force enable 2>/dev/null || true
sudo ufw allow ssh 2>/dev/null || true
sudo ufw allow 'Nginx Full' 2>/dev/null || true

print_step "Testing Nginx configuration..."
if sudo nginx -t 2>/dev/null; then
    sudo systemctl restart nginx
    sudo systemctl enable nginx
    print_status "Nginx configured successfully"
else
    print_warning "Nginx configuration test failed. Skipping..."
fi

print_step "Creating helper scripts..."

# Create setup script for after files are copied
cat > setup.sh << 'EOF'
#!/bin/bash
echo "🚀 Setting up Raspberry Pi Control Center..."
npm install
npm run build
sudo systemctl daemon-reload
sudo systemctl enable raspberry-pi-control
sudo systemctl start raspberry-pi-control
echo "✅ Setup complete! Access your Pi at: http://$(hostname -I | awk '{print $1}')"
EOF

chmod +x setup.sh

# Create update script
cat > update.sh << 'EOF'
#!/bin/bash
echo "🔄 Updating Raspberry Pi Control Center..."
sudo systemctl stop raspberry-pi-control
git pull
npm install
npm run build
sudo systemctl start raspberry-pi-control
echo "✅ Update complete!"
EOF

chmod +x update.sh

# Create logs script
cat > logs.sh << 'EOF'
#!/bin/bash
echo "📋 Showing Raspberry Pi Control Center logs..."
sudo journalctl -u raspberry-pi-control -f
EOF

chmod +x logs.sh

# Create restart script
cat > restart.sh << 'EOF'
#!/bin/bash
echo "🔄 Restarting Raspberry Pi Control Center..."
sudo systemctl restart raspberry-pi-control
echo "✅ Service restarted!"
EOF

chmod +x restart.sh

print_step "Getting network information..."
IP_ADDRESS=$(hostname -I | awk '{print $1}')
HOSTNAME=$(hostname)

print_step "Creating desktop shortcut (if available)..."
if [ -d "$HOME/Desktop" ]; then
    cat > "$HOME/Desktop/Raspberry Pi Control Center.desktop" << EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Raspberry Pi Control Center
Comment=Control your Raspberry Pi from your browser
Exec=xdg-open http://localhost
Icon=applications-internet
Terminal=false
Categories=Network;WebBrowser;
EOF
    chmod +x "$HOME/Desktop/Raspberry Pi Control Center.desktop"
    print_status "Desktop shortcut created"
fi

# Print completion message
print_footer

echo ""
echo "🎉 Installation is almost complete! Here's what to do next:"
echo ""
echo "1. 📁 Copy your application files to: $PROJECT_DIR"
echo "   You can use SCP, USB drive, or git clone your repository"
echo ""
echo "2. 🚀 Run the setup command:"
echo "   cd $PROJECT_DIR && ./setup.sh"
echo ""
echo "3. 🌐 Access your Control Center:"
echo "   Local: http://localhost"
echo "   Network: http://$IP_ADDRESS"
echo ""
echo "🔧 Helpful Commands:"
echo "   View logs:     ./logs.sh"
echo "   Update app:    ./update.sh"
echo "   Restart:       ./restart.sh"
echo "   Service status: sudo systemctl status $SERVICE_NAME"
echo ""
echo "📁 Project Directory: $PROJECT_DIR"
echo "🏠 Hostname: $HOSTNAME"
echo "🌐 IP Address: $IP_ADDRESS"
echo ""
print_warning "⚠️  Remember to copy your application files before running setup!"
print_warning "⚠️  You may need to reboot for GPIO permissions to take full effect"
echo ""
echo "🍓 Enjoy your Raspberry Pi Control Center!"