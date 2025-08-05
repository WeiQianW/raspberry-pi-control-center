# Raspberry Pi Control Center - Deployment Guide

This guide will help you deploy the Raspberry Pi Control Center onto your Raspberry Pi device.

## Prerequisites

### Hardware Requirements
- Raspberry Pi 3/4/5 (recommended) or Raspberry Pi Zero 2 W
- At least 8GB SD card (16GB+ recommended)
- Stable internet connection
- Power supply for your Raspberry Pi

### Software Requirements
- Raspberry Pi OS (64-bit recommended)
- Node.js 18+ and npm
- Git

## Step 1: Prepare Your Raspberry Pi

### 1.1 Install Raspberry Pi OS
1. Download Raspberry Pi Imager: https://www.raspberrypi.com/software/
2. Flash Raspberry Pi OS (64-bit Lite recommended) to your SD card
3. Boot up your Raspberry Pi and complete initial setup

### 1.2 System Update and Configuration
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y git curl build-essential

# Set up Node.js repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x or higher
npm --version   # Should show 9.x or higher
```

### 1.3 Configure System Settings
```bash
# Set hostname (optional but recommended)
sudo hostnamectl set-hostname raspberrypi-control

# Enable SSH if not already enabled
sudo systemctl enable ssh
sudo systemctl start ssh

# Configure timezone
sudo timedatectl set-timezone Your_Time_Zone  # e.g., America/New_York
```

## Step 2: Deploy the Application

### 2.1 Clone the Repository
```bash
# Navigate to home directory
cd ~

# Clone the repository (replace with your actual repo URL)
git clone https://github.com/your-username/raspberry-pi-control-center.git

# Navigate to project directory
cd raspberry-pi-control-center
```

### 2.2 Install Dependencies
```bash
# Install Node.js dependencies
npm install

# Install global dependencies for build tools
sudo npm install -g typescript tsx
```

### 2.3 Configure Environment Variables
```bash
# Create environment file
cp .env.example .env  # If .env.example exists, or create new

# Edit environment file
nano .env
```

Add the following environment variables:
```env
# Application Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# GPIO Configuration (if using real GPIO)
GPIO_ENABLED=true

# Security (optional but recommended)
SESSION_SECRET=your-super-secret-session-key-here
```

### 2.4 Build the Application
```bash
# Build the Next.js application
npm run build

# Generate Prisma client (if using database)
npm run db:generate
```

## Step 3: Set Up GPIO Access (Optional)

If you want to control actual GPIO pins:

### 3.1 Install GPIO Libraries
```bash
# Install onoff library for GPIO control
sudo npm install onoff

# Or install rpio for alternative GPIO access
sudo npm install rpio
```

### 3.2 Configure GPIO Permissions
```bash
# Add user to gpio group
sudo usermod -a -G gpio $USER

# Create udev rules for GPIO access
sudo tee /etc/udev/rules.d/99-gpio.rules > /dev/null <<EOL
SUBSYSTEM=="gpio", KERNEL=="gpiochip*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys/class/gpio/export /sys/class/gpio/unexport ; chmod 220 /sys/class/gpio/export /sys/class/gpio/unexport'"
SUBSYSTEM=="gpio", KERNEL=="gpio*", ACTION=="add", PROGRAM="/bin/sh -c 'chown root:gpio /sys%p/direction /sys%p/edge /sys%p/value ; chmod 660 /sys%p/direction /sys%p/edge /sys%p/value'"
EOL

# Reload udev rules
sudo udevadm control --reload-rules
sudo udevadm trigger

# You may need to reboot for changes to take effect
sudo reboot
```

## Step 4: Set Up System Service

### 4.1 Create Systemd Service
```bash
# Create service file
sudo tee /etc/systemd/system/raspberry-pi-control.service > /dev/null <<EOL
[Unit]
Description=Raspberry Pi Control Center
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/raspberry-pi-control-center
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOST=0.0.0.0

[Install]
WantedBy=multi-user.target
EOL
```

### 4.2 Enable and Start Service
```bash
# Reload systemd daemon
sudo systemctl daemon-reload

# Enable service to start on boot
sudo systemctl enable raspberry-pi-control

# Start the service
sudo systemctl start raspberry-pi-control

# Check service status
sudo systemctl status raspberry-pi-control
```

## Step 5: Configure Reverse Proxy (Optional)

For better security and to access the application on port 80/443:

### 5.1 Install Nginx
```bash
sudo apt install -y nginx
```

### 5.2 Configure Nginx
```bash
# Create Nginx configuration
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

# Enable the site
sudo ln -s /etc/nginx/sites-available/raspberry-pi-control /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 5.3 Enable HTTPS (Optional)
```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain and install SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is already configured
```

## Step 6: Access Your Application

### 6.1 Find Your Raspberry Pi IP
```bash
# Show IP address
hostname -I
```

### 6.2 Access the Web Interface
- Without Nginx: `http://your-pi-ip:3000`
- With Nginx: `http://your-pi-ip`
- With HTTPS: `https://your-pi-ip` or `https://your-domain.com`

## Step 7: Maintenance and Monitoring

### 7.1 Check Application Status
```bash
# Check service status
sudo systemctl status raspberry-pi-control

# View application logs
sudo journalctl -u raspberry-pi-control -f

# Check Nginx logs (if using)
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 7.2 Update the Application
```bash
# Navigate to project directory
cd ~/raspberry-pi-control-center

# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Rebuild application
npm run build

# Restart service
sudo systemctl restart raspberry-pi-control
```

### 7.3 Backup and Restore
```bash
# Backup entire application
sudo tar -czf raspberry-pi-control-backup.tar.gz -C /home/pi raspberry-pi-control-center

# Backup configuration and data
sudo cp -r /home/pi/raspberry-pi-control-center/.env ./backup/
sudo cp -r /home/pi/raspberry-pi-control-center/db ./backup/  # If using database
```

## Troubleshooting

### Common Issues

1. **GPIO Permission Denied**
   ```bash
   sudo usermod -a -G gpio $USER
   # Log out and log back in, or reboot
   ```

2. **Port Already in Use**
   ```bash
   # Find process using port 3000
   sudo lsof -i :3000
   sudo kill -9 <PID>
   ```

3. **Service Won't Start**
   ```bash
   # Check service logs
   sudo journalctl -u raspberry-pi-control --no-pager
   
   # Check if Node.js is installed correctly
   node --version
   npm --version
   ```

4. **WebSocket Connection Issues**
   - Ensure firewall allows port 3000
   - Check if reverse proxy is configured correctly for WebSocket upgrades

### Performance Optimization

1. **Enable Overclocking (Advanced)**
   ```bash
   sudo raspi-config
   # Go to Performance Options -> Overclock
   ```

2. **Disable Unused Services**
   ```bash
   sudo systemctl disable bluetooth
   sudo systemctl disable avahi-daemon
   ```

3. **Configure Swap File**
   ```bash
   # Check current swap
   free -h
   
   # Adjust swap size if needed
   sudo dphys-swapfile swapoff
   sudo nano /etc/dphys-swapfile
   # Change CONF_SWAPSIZE=2048 (2GB)
   sudo dphys-swapfile swapon
   ```

## Security Considerations

1. **Change Default Password**
   ```bash
   passwd
   ```

2. **Configure Firewall**
   ```bash
   sudo apt install -y ufw
   sudo ufw allow ssh
   sudo ufw allow 80
   sudo ufw allow 443
   sudo ufw enable
   ```

3. **Regular Updates**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

4. **Application Security**
   - Use strong session secrets
   - Enable HTTPS in production
   - Regularly update Node.js dependencies
   - Monitor application logs for suspicious activity

## Support

If you encounter any issues during deployment:
1. Check the troubleshooting section above
2. Review application logs: `sudo journalctl -u raspberry-pi-control -f`
3. Check system resources: `htop`, `df -h`, `free -h`
4. Ensure all dependencies are properly installed

Enjoy your Raspberry Pi Control Center! 🎉