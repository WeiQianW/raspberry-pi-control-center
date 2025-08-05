import { Server } from 'socket.io';

interface SystemStatus {
  cpu: number;
  memory: number;
  temperature: number;
  disk: number;
  uptime: number;
}

interface GPIOPin {
  pin: number;
  name: string;
  state: boolean;
  mode: 'input' | 'output';
}

export const setupSocket = (io: Server) => {
  // Store connected clients
  const connectedClients = new Set<string>();
  
  // System status broadcast interval
  let statusInterval: NodeJS.Timeout;

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    connectedClients.add(socket.id);

    // Send initial system status
    sendSystemStatus(socket);
    
    // Send initial GPIO status
    sendGPIOStatus(socket);

    // Handle system status request
    socket.on('request-system-status', () => {
      sendSystemStatus(socket);
    });

    // Handle GPIO status request
    socket.on('request-gpio-status', () => {
      sendGPIOStatus(socket);
    });

    // Handle GPIO toggle request
    socket.on('toggle-gpio', (data: { pin: number; state?: boolean }) => {
      console.log('GPIO toggle request:', data);
      
      // Simulate GPIO toggle
      const newState = data.state !== undefined ? data.state : Math.random() > 0.5;
      
      // Broadcast GPIO update to all clients
      io.emit('gpio-update', {
        pin: data.pin,
        state: newState,
        timestamp: new Date().toISOString()
      });
    });

    // Handle service control request
    socket.on('control-service', (data: { service: string; action: 'start' | 'stop' | 'restart' }) => {
      console.log('Service control request:', data);
      
      // Simulate service control
      const newStatus = data.action === 'stop' ? 'stopped' : 'running';
      
      // Broadcast service update to all clients
      io.emit('service-update', {
        service: data.service,
        action: data.action,
        status: newStatus,
        timestamp: new Date().toISOString()
      });
    });

    // Handle messages (keep existing functionality)
    socket.on('message', (msg: { text: string; senderId: string }) => {
      // Echo: broadcast message only the client who send the message
      socket.emit('message', {
        text: `Echo: ${msg.text}`,
        senderId: 'system',
        timestamp: new Date().toISOString(),
      });
    });

    // Start broadcasting system status if this is the first client
    if (connectedClients.size === 1) {
      startSystemStatusBroadcast(io);
    }

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      connectedClients.delete(socket.id);
      
      // Stop broadcasting if no clients are connected
      if (connectedClients.size === 0 && statusInterval) {
        clearInterval(statusInterval);
      }
    });

    // Send welcome message
    socket.emit('message', {
      text: 'Welcome to Raspberry Pi Control Center!',
      senderId: 'system',
      timestamp: new Date().toISOString(),
    });
  });

  // Function to send system status to a specific socket
  const sendSystemStatus = (socket: any) => {
    const systemStatus: SystemStatus = {
      cpu: Math.random() * 100,
      memory: Math.random() * 100,
      temperature: 40 + Math.random() * 20,
      disk: Math.random() * 100,
      uptime: Math.floor(Math.random() * 86400)
    };

    socket.emit('system-status', {
      ...systemStatus,
      timestamp: new Date().toISOString()
    });
  };

  // Function to send GPIO status to a specific socket
  const sendGPIOStatus = (socket: any) => {
    const gpioPins: GPIOPin[] = [
      { pin: 2, name: 'LED Red', state: false, mode: 'output' },
      { pin: 3, name: 'LED Green', state: false, mode: 'output' },
      { pin: 4, name: 'LED Blue', state: false, mode: 'output' },
      { pin: 17, name: 'Relay 1', state: false, mode: 'output' },
      { pin: 18, name: 'Relay 2', state: false, mode: 'output' },
      { pin: 27, name: 'Sensor 1', state: false, mode: 'input' },
      { pin: 22, name: 'Sensor 2', state: false, mode: 'input' },
      { pin: 23, name: 'Button 1', state: false, mode: 'input' }
    ];

    socket.emit('gpio-status', {
      pins: gpioPins,
      timestamp: new Date().toISOString()
    });
  };

  // Function to start broadcasting system status to all clients
  const startSystemStatusBroadcast = (io: Server) => {
    statusInterval = setInterval(() => {
      if (connectedClients.size > 0) {
        const systemStatus: SystemStatus = {
          cpu: Math.random() * 100,
          memory: Math.random() * 100,
          temperature: 40 + Math.random() * 20,
          disk: Math.random() * 100,
          uptime: Math.floor(Math.random() * 86400)
        };

        io.emit('system-status', {
          ...systemStatus,
          timestamp: new Date().toISOString()
        });
      }
    }, 2000); // Update every 2 seconds
  };
};