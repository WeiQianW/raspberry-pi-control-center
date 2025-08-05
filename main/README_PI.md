# 🍓 Raspberry Pi Control Center

**The ultimate web interface for controlling your Raspberry Pi with real-time monitoring, GPIO control, and automation.**

## 🚀 Super Easy Setup

**One command installation:**
```bash
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

That's it! Your Raspberry Pi will be ready in minutes.

## ✨ What You Can Do

### 📊 Real-time System Monitoring
- **Live CPU, Memory, Temperature, and Disk usage**
- **Beautiful charts and progress bars**
- **System uptime and network information**
- **Real-time updates every 2 seconds**

### 🔌 GPIO Control Center
- **Control LEDs, relays, and motors**
- **Read sensors and buttons**
- **Visual pin status indicators**
- **Real-time pin state updates**

### 🖥️ Service Management
- **Start, stop, restart system services**
- **Monitor service status and resource usage**
- **Auto-restart failed services**
- **Service dependency management**

### ⚙️ Automation Workflows
- **Create automated sequences**
- **Schedule tasks (daily, weekly, custom times)**
- **Trigger based on GPIO events or webhooks**
- **Visual workflow builder**

### 📋 System Logging
- **Real-time log viewing**
- **Color-coded log levels**
- **Log filtering and search**
- **System information display**

### 🌐 Web Features
- **Responsive design works on all devices**
- **Real-time WebSocket updates**
- **No page refresh needed**
- **Mobile-friendly interface**

## 🎯 Perfect For

- **Home Automation** - Control lights, sensors, and devices
- **Robotics Projects** - Monitor and control robots
- **Weather Stations** - Collect and display sensor data
- **Smart Gardens** - Automate watering and monitoring
- **Media Centers** - Manage services and playback
- **Learning Projects** - Great for understanding GPIO and system control
- **Industrial Control** - Monitor and control industrial processes

## 🛠️ Hardware You Can Control

### Output Devices
- **LEDs** - Any color, any brightness
- **Relays** - Control high-power devices
- **Motors** - DC motors, stepper motors, servos
- **Solenoids** - Locks, valves, actuators
- **Buzzers** - Audio feedback and alerts
- **Displays** - LCD, OLED, LED matrices

### Input Devices
- **Buttons** - Momentary and toggle switches
- **Sensors** - Temperature, humidity, motion, light
- **Encoders** - Rotary encoders for precise control
- **Keypads** - Matrix keypads for input
- **Distance Sensors** - Ultrasonic, infrared

### Communication
- **I2C Devices** - Sensors, displays, RTC modules
- **SPI Devices** - High-speed communication
- **Serial Devices** - GPS, modules, other computers
- **Wireless** - RF, Bluetooth modules

## 📱 Access from Anywhere

- **Local Network** - `http://your-pi-ip`
- **Mobile Devices** - Works on phones and tablets
- **Desktop Computers** - Full-featured desktop interface
- **Remote Access** - Set up port forwarding for external access

## 🔧 Technical Features

### Backend
- **Next.js 15** with TypeScript
- **Real-time WebSocket** communication
- **RESTful API** for all operations
- **Systemd service** for auto-start on boot
- **Nginx reverse proxy** for better performance

### Frontend
- **React 19** with modern hooks
- **Tailwind CSS** for responsive design
- **shadcn/ui** components for beautiful UI
- **Real-time updates** without page refresh
- **Progressive Web App** capabilities

### System Integration
- **GPIO control** with proper permissions
- **Service management** with systemd
- **Process monitoring** and resource tracking
- **Log aggregation** and filtering
- **System information** display

## 🚀 Installation Options

### Option 1: One-Click Install (Recommended)
```bash
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

### Option 2: Manual Install
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs nginx ufw

# Download installer
wget https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh
chmod +x install.sh
./install.sh
```

### Option 3: Docker Install
```bash
# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Run Docker setup
wget https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/docker-setup.sh
chmod +x docker-setup.sh
./docker-setup.sh
```

## 📋 System Requirements

### Minimum Requirements
- **Raspberry Pi Zero 2 W** or better
- **8GB SD card** (16GB+ recommended)
- **Network connection** (WiFi or Ethernet)
- **Power supply** (2.5A+ recommended)

### Recommended Requirements
- **Raspberry Pi 4** (4GB+ RAM) or Raspberry Pi 5
- **32GB+ SD card** or USB SSD
- **Stable internet connection**
- **Cooling solution** for heavy use

### Supported Operating Systems
- **Raspberry Pi OS** (64-bit recommended)
- **Ubuntu for Raspberry Pi**
- **Other ARM64 Linux distributions**

## 🎮 Getting Started

### 1. Install the Application
```bash
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

### 2. Copy Your Files
```bash
# Using Git
cd ~/raspberry-pi-control-center
git clone https://github.com/your-username/raspberry-pi-control-center.git .

# Or copy files manually (see COPY_FILES.md)
```

### 3. Final Setup
```bash
cd ~/raspberry-pi-control-center
./setup.sh
```

### 4. Access Your Control Center
Open your browser and go to `http://your-pi-ip`

## 🔌 Hardware Setup Examples

### Basic LED Control
```bash
# Connect LED to GPIO pin 2
# LED anode -> 330Ω resistor -> GPIO 2
# LED cathode -> GND

# Use the web interface to control the LED
# Or create a workflow to blink it automatically
```

### Relay Control
```bash
# Connect relay module to GPIO pin 17
# Relay VCC -> 5V
# Relay GND -> GND
# Relay IN -> GPIO 17

# Control high-power devices like lights, motors, etc.
```

### Temperature Sensor
```bash
# Connect DHT22 sensor to GPIO pin 4
# Sensor VCC -> 3.3V
# Sensor GND -> GND
# Sensor DATA -> GPIO 4

# Monitor temperature in the web interface
```

## 📊 Monitoring Dashboard

### System Metrics
- **CPU Usage** - Real-time percentage and history
- **Memory Usage** - RAM usage and available memory
- **Temperature** - CPU and system temperature
- **Disk Usage** - Storage space and usage trends
- **Network** - Interface status and IP addresses
- **Uptime** - System running time

### Service Status
- **Web Server** (Nginx/Apache)
- **Database** (PostgreSQL/MySQL)
- **Home Assistant**
- **Node-RED**
- **Docker containers**
- **Custom services**

### GPIO Status
- **Pin states** - High/Low status
- **Pin modes** - Input/Output configuration
- **Real-time updates** - Live pin changes
- **Pin naming** - Custom pin labels

## ⚡ Automation Features

### Workflow Triggers
- **Schedule** - Daily, weekly, custom times
- **GPIO Events** - Pin state changes
- **Webhooks** - HTTP triggers
- **Manual** - On-demand execution

### Workflow Actions
- **GPIO Control** - Set pin states
- **Service Management** - Start/stop services
- **Delays** - Time-based waits
- **Conditions** - If/then logic
- **Notifications** - Email, webhooks

### Example Workflows
```yaml
Morning Automation:
  trigger: "07:00 every weekday"
  actions:
    - Turn on bedroom lights (GPIO 2)
    - Start coffee maker (GPIO 3)
    - Start Home Assistant service
    - Wait 5 minutes
    - Turn off coffee maker (GPIO 3)

Temperature Alert:
  trigger: "Temperature > 25°C"
  actions:
    - Turn on fan (GPIO 4)
    - Send notification email
    - Log high temperature event
```

## 🔧 Management Commands

### Service Management
```bash
# Check status
sudo systemctl status raspberry-pi-control

# View logs
./logs.sh

# Restart service
./restart.sh

# Update application
./update.sh
```

### Application Management
```bash
# View real-time logs
sudo journalctl -u raspberry-pi-control -f

# Check system resources
htop

# Check network status
hostname -I

# Reboot system
sudo reboot
```

## 🌐 Network Configuration

### Local Access
- **Direct**: `http://localhost`
- **Network**: `http://your-pi-ip`
- **mDNS**: `http://raspberrypi.local` (if enabled)

### Remote Access
```bash
# Enable port forwarding on your router
# Forward port 80 to your Pi's IP address

# Or use SSH tunnel
ssh -L 8080:localhost:80 pi@your-pi-ip
# Then access http://localhost:8080
```

### Dynamic DNS
```bash
# Set up Dynamic DNS for remote access
# Services like DuckDNS, No-IP, etc.
# Update your domain to point to your Pi's IP
```

## 🔒 Security Features

### Application Security
- **Session management** with secure cookies
- **Input validation** and sanitization
- **CSRF protection** for forms
- **Rate limiting** for API endpoints
- **Secure headers** for web responses

### System Security
- **Firewall** configuration (UFW)
- **Service isolation** with systemd
- **GPIO permission** management
- **Log monitoring** and alerting
- **Regular security updates**

### Network Security
- **HTTPS support** with SSL certificates
- **Reverse proxy** with Nginx
- **WebSocket security** with proper validation
- **API authentication** (optional)
- **IP whitelisting** (optional)

## 📱 Mobile Features

### Responsive Design
- **Mobile-first** design approach
- **Touch-friendly** controls and buttons
- **Adaptive layout** for all screen sizes
- **Offline support** with service workers

### Mobile-Specific Features
- **Home screen** support (PWA)
- **Push notifications** (optional)
- **Gesture support** for navigation
- **Camera integration** (optional)
- **GPS location** (optional)

## 🎨 Customization

### Appearance
- **Theme support** (light/dark mode)
- **Custom colors** and branding
- **Logo and icon** customization
- **Layout customization** options

### Functionality
- **Custom GPIO** pin configurations
- **Additional services** and monitoring
- **Custom workflows** and automations
- **Third-party integrations** via APIs
- **Plugin system** (optional)

## 🆘 Troubleshooting

### Common Issues

**Problem: Can't access the web interface**
```bash
# Check service status
sudo systemctl status raspberry-pi-control

# Check if port is open
sudo netstat -tlnp | grep :3000

# Check firewall
sudo ufw status
```

**Problem: GPIO controls don't work**
```bash
# Check GPIO permissions
groups $USER

# Reboot for permissions to take effect
sudo reboot

# Check GPIO access
ls -la /sys/class/gpio/
```

**Problem: Service won't start**
```bash
# Check logs for errors
./logs.sh

# Check Node.js installation
node --version
npm --version

# Reinstall dependencies
npm install
```

### Get Help

1. **Check the logs**: `./logs.sh`
2. **Check service status**: `sudo systemctl status raspberry-pi-control`
3. **Reboot the system**: `sudo reboot`
4. **Reinstall**: Run the installer again

## 📈 Performance Optimization

### System Optimization
- **Overclocking** (Raspberry Pi 4/5)
- **Swap file** configuration
- **Service optimization** and tuning
- **Memory management** improvements

### Application Optimization
- **Build optimization** for production
- **Asset compression** and caching
- **Database optimization** (if using)
- **WebSocket connection** pooling

### Network Optimization
- **CDN integration** for static assets
- **Load balancing** (multiple Pis)
- **Caching strategies** for API responses
- **Compression** for network traffic

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Test thoroughly**
5. **Submit a pull request**

### Development Setup
```bash
# Clone the repository
git clone https://github.com/your-username/raspberry-pi-control-center.git

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

## 🙏 Acknowledgments

- **Raspberry Pi Foundation** for the amazing hardware
- **Next.js team** for the excellent framework
- **shadcn/ui** for the beautiful components
- **Tailwind CSS** for the utility-first CSS framework
- **Socket.io** for real-time communication
- **All contributors** and users of this project

---

## 🎉 Start Controlling Your Raspberry Pi Today!

```bash
curl -sSL https://raw.githubusercontent.com/your-username/raspberry-pi-control-center/main/install.sh | bash
```

**Transform your Raspberry Pi into a powerful control center with just one command!** 🍓