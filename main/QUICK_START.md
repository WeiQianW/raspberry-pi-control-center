# 🚀 Raspberry Pi Control Center - Quick Start Guide

## The Easiest Way to Get Started

### Option 1: One-Click Install (Recommended)

**On your Raspberry Pi, run this single command:**

```bash
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

That's it! The installer will:
- ✅ Install Node.js and all dependencies
- ✅ Set up the project directory
- ✅ Configure GPIO permissions
- ✅ Set up Nginx reverse proxy
- ✅ Configure firewall
- ✅ Create helper scripts
- ✅ Create desktop shortcuts

### Option 2: Manual Setup (5 minutes)

If you prefer manual setup:

```bash
# 1. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 2. Install dependencies
sudo apt install -y git nginx ufw

# 3. Download and run installer
wget https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh
chmod +x install.sh
./install.sh
```

---

## 📋 After Installation

### Step 1: Copy Your Application Files

The installer creates a directory but you need to copy your application files:

**Option A: Using Git (if you have a repository)**
```bash
cd ~/raspberry-pi-control-center
git clone https://github.com/your-username/raspberry-pi-control-center.git .
```

**Option B: Using SCP (from your computer)**
```bash
# From your development machine
scp -r ./src ./package*.json ./prisma pi@your-pi-ip:~/raspberry-pi-control-center/
```

**Option C: Using USB drive**
- Copy files to a USB drive
- Plug into Raspberry Pi
- Copy files to `~/raspberry-pi-control-center/`

### Step 2: Final Setup

```bash
cd ~/raspberry-pi-control-center
./setup.sh
```

### Step 3: Access Your Control Center

Open your web browser and go to:
- **Local access**: `http://localhost`
- **Network access**: `http://your-pi-ip`

---

## 🎯 What You Get

### 🌟 Features Ready to Use
- **Real-time System Monitoring**: CPU, Memory, Temperature, Disk usage
- **GPIO Control**: Control LEDs, relays, read sensors
- **Service Management**: Start/stop system services
- **Automation Workflows**: Create automated sequences
- **System Logs**: View and monitor system logs
- **WebSocket Support**: Real-time updates without page refresh

### 🛠️ Helper Scripts Created
- `./setup.sh` - Final setup after copying files
- `./update.sh` - Update the application
- `./logs.sh` - View application logs
- `./restart.sh` - Restart the service

### 🖥️ Desktop Integration
- Desktop shortcut for easy access
- Auto-start on boot
- System service management

---

## 🔧 Common Commands

### Service Management
```bash
# Check status
sudo systemctl status raspberry-pi-control

# View logs
./logs.sh

# Restart service
./restart.sh

# Stop service
sudo systemctl stop raspberry-pi-control

# Start service
sudo systemctl start raspberry-pi-control
```

### Application Management
```bash
# Update application
./update.sh

# View real-time logs
sudo journalctl -u raspberry-pi-control -f

# Check network connectivity
hostname -I
```

---

## 🌐 Access Points

| Method | URL | Description |
|--------|-----|-------------|
| Direct | `http://localhost` | Local access on the Pi |
| Network | `http://your-pi-ip` | Access from other devices |
| SSH | `ssh pi@your-pi-ip` | Command line access |

**Find your IP address:**
```bash
hostname -I
```

---

## 🆘 Troubleshooting

### Common Issues

**Problem:** GPIO controls don't work
```bash
# Solution: Reboot for GPIO permissions to take effect
sudo reboot
```

**Problem:** Service won't start
```bash
# Solution: Check logs
./logs.sh

# Solution: Check if files are copied
ls -la ~/raspberry-pi-control-center/
```

**Problem:** Can't access from network
```bash
# Solution: Check firewall
sudo ufw status

# Solution: Check IP address
hostname -I

# Solution: Check Nginx status
sudo systemctl status nginx
```

**Problem:** Application files not found
```bash
# Solution: Copy your files first
# Make sure you have src/, package.json, etc. in the project directory
```

### Get Help

1. **Check logs**: `./logs.sh`
2. **Check service status**: `sudo systemctl status raspberry-pi-control`
3. **Check network**: `ping your-pi-ip`
4. **Reboot**: `sudo reboot`

---

## 🎉 Next Steps

1. **✅ Run the installer** (one command)
2. **📁 Copy your application files** to the Pi
3. **🚀 Run final setup** with `./setup.sh`
4. **🌐 Access in browser** at `http://your-pi-ip`
5. **🔌 Connect hardware** (LEDs, sensors, etc.)
6. **⚙️ Customize** for your specific needs

---

## 📱 Mobile Access

You can access your Raspberry Pi Control Center from:
- **Web browsers** on any device
- **Mobile phones** and tablets
- **Other computers** on the same network

Just navigate to `http://your-pi-ip` in any web browser!

---

## 🚀 Advanced Options

### Enable HTTPS
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com
```

### Custom Domain
1. Point your domain to your Pi's IP address
2. Update Nginx configuration
3. Set up SSL certificate

### Database Setup
If you want to use a real database:
```bash
# Install PostgreSQL
sudo apt install postgresql

# Configure database connection in .env
DATABASE_URL="postgresql://user:password@localhost/database"
```

---

🎉 **You're all set! Your Raspberry Pi is now a powerful control center!** 🍓