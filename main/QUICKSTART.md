# 🍓 Raspberry Pi Control Center - Quick Start Guide

## 🚀 Super Easy Setup (Recommended)

### Method 1: One-Click Install (Easiest)
```bash
# Run this single command on your Raspberry Pi:
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

### Method 2: Download & Run
```bash
# Download the installer
wget https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh

# Make it executable
chmod +x install.sh

# Run the installer
./install.sh
```

---

## 📋 What the Installer Does

The one-click installer automatically:
- ✅ Installs Node.js and npm
- ✅ Updates your Raspberry Pi system
- ✅ Sets up Nginx web server
- ✅ Configures firewall
- ✅ Sets up GPIO permissions
- ✅ Creates helper scripts
- ✅ Sets up reverse proxy
- ✅ Creates desktop shortcut

---

## 🎯 After Installation

### Step 1: Copy Your Files
Copy your application files to the project directory:
```bash
# Option A: Using Git
cd ~/raspberry-pi-control-center
git clone <your-repo-url> .

# Option B: Using SCP (from your computer)
scp -r ./project/* pi@raspberrypi:~/raspberry-pi-control-center/

# Option C: Using USB drive
# Copy files to USB drive, plug into Pi, then:
cp /path/to/usb/* ~/raspberry-pi-control-center/
```

### Step 2: Run Setup
```bash
cd ~/raspberry-pi-control-center
./setup.sh
```

### Step 3: Access Your Control Center
Open your web browser and go to:
- **Local access**: `http://localhost`
- **Network access**: `http://your-pi-ip-address`

Find your Pi's IP address:
```bash
hostname -I
```

---

## 🛠️ Easy Management Commands

The installer creates helpful scripts:

| Command | What it does |
|---------|-------------|
| `./setup.sh` | Install dependencies and start the service |
| `./update.sh` | Update the application |
| `./logs.sh` | View application logs |
| `./restart.sh` | Restart the service |

### System Commands
```bash
# Check service status
sudo systemctl status raspberry-pi-control

# Start/stop service
sudo systemctl start raspberry-pi-control
sudo systemctl stop raspberry-pi-control

# Enable/disable auto-start
sudo systemctl enable raspberry-pi-control
sudo systemctl disable raspberry-pi-control
```

---

## 🔧 Hardware Setup (Optional)

### Connect LEDs (Example)
```
GPIO 2 (Pin 3)  → 220Ω resistor → LED → GND
GPIO 3 (Pin 5)  → 220Ω resistor → LED → GND  
GPIO 4 (Pin 7)  → 220Ω resistor → LED → GND
```

### Connect Buttons (Example)
```
GPIO 23 (Pin 16) → Button → GND
GPIO 24 (Pin 18) → Button → GND
```

### Connect Relays (Example)
```
GPIO 17 (Pin 11) → Relay module IN1
GPIO 18 (Pin 12) → Relay module IN2
GND → Relay module GND
5V  → Relay module VCC
```

---

## 🌐 Access from Anywhere

### Local Network
Your Control Center is available at:
- `http://raspberrypi.local` (if Bonjour is enabled)
- `http://your-pi-ip-address`

### Internet Access (Optional)
To access from outside your home network:

1. **Set up Dynamic DNS**
   ```bash
   # Install ddclient
   sudo apt install ddclient
   ```

2. **Configure Port Forwarding**
   - Forward port 80 and 443 to your Pi's IP address
   - Enable in your router settings

3. **Set up HTTPS**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## 📱 Mobile Access

### On Your Phone/Tablet
1. Connect to the same WiFi network as your Pi
2. Open web browser
3. Go to `http://raspberrypi.local` or `http://pi-ip-address`
4. Bookmark the page for easy access

### Create Mobile App Shortcut
- **iOS**: Tap "Share" → "Add to Home Screen"
- **Android**: Tap "Menu" → "Add to Home screen"

---

## 🔍 Troubleshooting

### Common Issues

**Problem**: Can't access the web interface
```bash
# Check if service is running
sudo systemctl status raspberry-pi-control

# Check if Nginx is running
sudo systemctl status nginx

# View logs
./logs.sh
```

**Problem**: GPIO controls don't work
```bash
# Check GPIO permissions
groups $USER  # Should include 'gpio'

# Reboot for permissions to take effect
sudo reboot
```

**Problem**: Service won't start
```bash
# Check Node.js installation
node --version
npm --version

# Reinstall dependencies
cd ~/raspberry-pi-control-center
rm -rf node_modules package-lock.json
npm install
./setup.sh
```

### Get Help
```bash
# Show system info
uname -a
free -h
df -h

# Check network
ip addr show
ping google.com

# Check GPIO
gpio readall
```

---

## 🎉 Next Steps

1. **Test GPIO Controls**: Connect an LED to GPIO 2 and try controlling it
2. **Set Up Workflows**: Create automation sequences
3. **Add Sensors**: Connect temperature, motion, or other sensors
4. **Explore Features**: Try all the tabs and options
5. **Customize**: Modify the code to add your own features

---

## 📚 Documentation

- [Full Documentation](DEPLOYMENT.md)
- [API Reference](docs/api.md)
- [Hardware Guide](docs/hardware.md)
- [Troubleshooting](docs/troubleshooting.md)

---

## 🍓 Enjoy Your Raspberry Pi Control Center!

You now have a powerful web interface to control your Raspberry Pi!
Start automating your projects and have fun! 🎊