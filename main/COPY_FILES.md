# 📁 What Files to Copy to Your Raspberry Pi

After running the installer, you need to copy your application files to the Raspberry Pi. Here's exactly what you need:

## 🗂️ Required Files

### Core Application Files
```
~/raspberry-pi-control-center/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Main application page
│   │   ├── layout.tsx         # App layout
│   │   └── api/               # API routes
│   ├── components/
│   │   └── ui/                # UI components
│   ├── hooks/
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── db.ts
│   │   └── socket.ts
│   └── app/globals.css
├── package.json
├── package-lock.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── components.json
└── prisma/
    └── schema.prisma
```

### Configuration Files
```
├── .env.example               # Environment template
├── .eslintrc.json
├── .gitignore
└── README.md
```

## 🚀 How to Copy Files

### Method 1: Using Git (Easiest)

**On your Raspberry Pi:**
```bash
cd ~/raspberry-pi-control-center
git clone https://github.com/your-username/raspberry-pi-control-center.git .
```

### Method 2: Using SCP (From your development machine)

**From your development computer:**
```bash
# Copy all files at once
scp -r ./src ./package*.json ./tsconfig.json ./tailwind.config.ts ./next.config.ts ./components.json pi@your-pi-ip:~/raspberry-pi-control-center/

# Copy additional files
scp ./.env.example ./prisma/schema.prisma pi@your-pi-ip:~/raspberry-pi-control-center/
```

### Method 3: Using Rsync (Faster for large projects)

**From your development computer:**
```bash
rsync -avz --progress \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='.git' \
    ./ pi@your-pi-ip:~/raspberry-pi-control-center/
```

### Method 4: Using USB Drive

1. **On your development machine:**
```bash
# Copy files to USB drive
cp -r ./src ./package*.json ./tsconfig.json ./tailwind.config.ts ./next.config.ts ./components.json /media/your-usb-drive/
cp ./.env.example ./prisma/schema.prisma /media/your-usb-drive/
```

2. **On your Raspberry Pi:**
```bash
# Copy from USB drive
cp -r /media/your-usb-drive/* ~/raspberry-pi-control-center/
```

### Method 5: Using GitHub Gist (For small projects)

1. **Create a gist with your files**
2. **On Raspberry Pi:**
```bash
cd ~/raspberry-pi-control-center
# Download each file from your gist
wget https://gist.githubusercontent.com/your-username/your-gist-id/raw/package.json
wget https://gist.githubusercontent.com/your-username/your-gist-id/raw/tsconfig.json
# ... etc
```

## 📋 File Checklist

Use this checklist to make sure you have all required files:

- [ ] `src/app/page.tsx` - Main application
- [ ] `src/app/layout.tsx` - App layout
- [ ] `src/components/ui/` - UI components (all files)
- [ ] `src/lib/utils.ts` - Utility functions
- [ ] `src/lib/db.ts` - Database configuration
- [ ] `src/lib/socket.ts` - WebSocket configuration
- [ ] `src/app/globals.css` - Global styles
- [ ] `package.json` - Node.js dependencies
- [ ] `package-lock.json` - Dependency lock file
- [ ] `tsconfig.json` - TypeScript configuration
- [ ] `tailwind.config.ts` - Tailwind CSS configuration
- [ ] `next.config.ts` - Next.js configuration
- [ ] `components.json` - shadcn/ui configuration
- [ ] `prisma/schema.prisma` - Database schema

## 🔧 After Copying Files

1. **Navigate to project directory:**
```bash
cd ~/raspberry-pi-control-center
```

2. **Verify files are copied:**
```bash
ls -la
```

3. **Run the final setup:**
```bash
./setup.sh
```

4. **Access your application:**
```bash
# Get your IP address
hostname -I

# Open browser and go to http://your-ip-address
```

## 🚨 Common Issues

### Problem: Missing files
```bash
# Check what's missing
ls -la

# Common missing files:
# - package.json
# - src/app/page.tsx
# - src/lib/utils.ts
```

### Problem: Wrong permissions
```bash
# Fix permissions
chmod +x setup.sh update.sh logs.sh restart.sh
```

### Problem: Node modules missing
```bash
# The setup.sh script will install dependencies
# But if you need to install manually:
npm install
```

### Problem: Build fails
```bash
# Clean build
rm -rf .next node_modules
npm install
npm run build
```

## 📱 Quick Test

After copying files and running setup, test your application:

```bash
# Check if service is running
sudo systemctl status raspberry-pi-control

# Check logs
./logs.sh

# Test in browser
# Open http://your-pi-ip in web browser
```

## 🎉 Success!

Once you've copied all files and run the setup script, your Raspberry Pi Control Center will be fully functional with:

- ✅ Real-time system monitoring
- ✅ GPIO control interface
- ✅ Service management
- ✅ Automation workflows
- ✅ System logging
- ✅ WebSocket real-time updates

Enjoy controlling your Raspberry Pi! 🍓