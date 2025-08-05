# 🍓 Raspberry Pi Control Center - Pi Setup Guide

## 🚀 The Easiest Way to Set Up Your Pi

### For Beginners: Copy & Paste Setup

#### Step 1: Prepare Your Pi
```bash
# Open terminal on your Raspberry Pi and run:
sudo apt update && sudo apt upgrade -y
```

#### Step 2: Install with One Command
```bash
# Copy this entire line and paste it into your Pi's terminal:
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

#### Step 3: Copy Your Files
```bash
# Choose ONE method below:

# Method A: If you have the files on a USB drive:
# Plug in USB drive, then:
cp /media/pi/USB_NAME/* ~/raspberry-pi-control-center/

# Method B: If you have the files on another computer:
# On your computer, run:
scp -r /path/to/project/* pi@raspberrypi:~/raspberry-pi-control-center/

# Method C: If you have a GitHub repository:
cd ~/raspberry-pi-control-center
git clone https://github.com/your-username/your-repo.git .
```

#### Step 4: Final Setup
```bash
cd ~/raspberry-pi-control-center
./setup.sh
```

#### Step 5: Access Your Control Center
```bash
# Find your Pi's IP address:
hostname -I

# Open web browser and go to:
http://YOUR_PI_IP_ADDRESS
```

---

## 🎯 What You Get

After setup, you'll have:
- 🌐 **Web Interface**: Control your Pi from any device
- 🔌 **GPIO Control**: Turn LEDs on/off, read sensors
- 📊 **System Monitoring**: CPU, memory, temperature, disk usage
- ⚙️ **Service Management**: Start/stop system services
- 🔄 **Automation**: Create workflows and schedules
- 📱 **Mobile Friendly**: Works on phones and tablets
- 🔄 **Real-time Updates**: Live data via WebSocket

---

## 📱 Access from Your Phone

1. Make sure your phone is on the same WiFi as your Pi
2. Open web browser (Safari, Chrome, etc.)
3. Go to `http://your-pi-ip-address`
4. Tap "Share" → "Add to Home Screen" for easy access

---

## 🔌 Connect Hardware (Optional)

### Simple LED Test
```
LED Long Leg (+) → GPIO 2 (Pin 3) → 220Ω resistor → LED Short Leg (-) → GND (Pin 6)
```

### Button Test
```
GPIO 23 (Pin 16) → Button → GND (Pin 20)
```

### Relay Control
```
GPIO 17 (Pin 11) → Relay IN
5V (Pin 2) → Relay VCC  
GND (Pin 6) → Relay GND
```

---

## 🛠️ Easy Commands

The installer creates simple commands:

| Command | What it does |
|---------|-------------|
| `./setup.sh` | Install and start the application |
| `./update.sh` | Update to latest version |
| `./logs.sh` | See what's happening |
| `./restart.sh` | Restart the application |

---

## 🆘 If Something Goes Wrong

### Problem: Can't access website
```bash
# Check if it's running:
sudo systemctl status raspberry-pi-control

# See what's wrong:
./logs.sh
```

### Problem: GPIO doesn't work
```bash
# Fix permissions:
sudo reboot
```

### Problem: Command not found
```bash
# Go to the right directory:
cd ~/raspberry-pi-control-center
```

---

## 🎉 You're Done!

Your Raspberry Pi Control Center is now running! Here's what to try:

1. **Open the website** in your browser
2. **Click the GPIO tab** and try turning pins on/off
3. **Check the Overview tab** to see your Pi's status
4. **Create a workflow** to automate tasks
5. **Connect some hardware** and control it

---

## 📞 Need Help?

### Check These Things:
- ✅ Pi is connected to internet
- ✅ You copied all the files correctly
- ✅ You ran `./setup.sh` after copying files
- ✅ You're using the right IP address

### Get System Info:
```bash
# Show IP address:
hostname -I

# Show disk space:
df -h

# Show memory:
free -h

# Show temperature:
vcgencmd measure_temp
```

---

## 🍓 Enjoy Your Pi Control Center!

You now have a professional web interface to control your Raspberry Pi. Start building amazing projects! 🎊