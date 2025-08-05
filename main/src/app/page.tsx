"use client"

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Activity, Cpu, HardDrive, MemoryStick, Thermometer, Zap, Settings, Workflow, Square } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface SystemStatus {
  cpu: number
  memory: number
  temperature: number
  disk: number
  uptime: number
  timestamp?: string
}

interface GPIOPin {
  pin: number
  name: string
  state: boolean
  mode: 'input' | 'output'
}

interface Service {
  name: string
  status: 'running' | 'stopped' | 'error' | 'restarting'
  description: string
  pid?: number
  memory?: number
  cpu?: number
  uptime?: number
}

export default function Home() {
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    cpu: 0,
    memory: 0,
    temperature: 0,
    disk: 0,
    uptime: 0
  })

  const [gpioPins, setGpioPins] = useState<GPIOPin[]>([])
  const [services, setServices] = useState<Service[]>([
    { name: 'nginx', status: 'running', description: 'Nginx web server' },
    { name: 'postgresql', status: 'running', description: 'PostgreSQL database' },
    { name: 'mosquitto', status: 'stopped', description: 'MQTT message broker' },
    { name: 'home-assistant', status: 'running', description: 'Home automation platform' },
    { name: 'node-red', status: 'restarting', description: 'Flow-based programming tool' },
    { name: 'docker', status: 'running', description: 'Docker container runtime' }
  ])

  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Initialize WebSocket connection
    socketRef.current = io('http://localhost:3000', {
      transports: ['websocket', 'polling']
    })

    const socket = socketRef.current

    socket.on('connect', () => {
      console.log('Connected to WebSocket')
      setIsConnected(true)
      
      // Request initial data
      socket.emit('request-system-status')
      socket.emit('request-gpio-status')
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket')
      setIsConnected(false)
    })

    // Listen for system status updates
    socket.on('system-status', (data: SystemStatus) => {
      setSystemStatus(data)
    })

    // Listen for GPIO status updates
    socket.on('gpio-status', (data: { pins: GPIOPin[] }) => {
      setGpioPins(data.pins)
    })

    // Listen for GPIO updates
    socket.on('gpio-update', (data: { pin: number; state: boolean }) => {
      setGpioPins(prev => 
        prev.map(pin => 
          pin.pin === data.pin ? { ...pin, state: data.state } : pin
        )
      )
    })

    // Listen for service updates
    socket.on('service-update', (data: { service: string; status: string }) => {
      setServices(prev => 
        prev.map(service => 
          service.name === data.service 
            ? { ...service, status: data.status as any }
            : service
        )
      )
    })

    // Listen for messages
    socket.on('message', (data: { text: string; senderId: string; timestamp: string }) => {
      console.log('Received message:', data)
    })

    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [])

  const toggleGpioPin = (pin: number) => {
    if (socketRef.current) {
      socketRef.current.emit('toggle-gpio', { pin })
    }
  }

  const toggleService = (serviceName: string, action: 'start' | 'stop' | 'restart') => {
    if (socketRef.current) {
      socketRef.current.emit('control-service', { service: serviceName, action })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-500'
      case 'stopped': return 'bg-gray-500'
      case 'error': return 'bg-red-500'
      case 'restarting': return 'bg-yellow-500'
      default: return 'bg-gray-500'
    }
  }

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <Square className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Raspberry Pi Control Center</h1>
                <p className="text-sm text-muted-foreground">Web Flow Management Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={isConnected ? "default" : "destructive"} className={isConnected ? "text-green-600 border-green-600" : "text-red-600 border-red-600"}>
                <Activity className="w-3 h-3 mr-1" />
                {isConnected ? 'Live' : 'Offline'}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="gpio">GPIO Control</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* System Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStatus.cpu.toFixed(1)}%</div>
                  <Progress value={systemStatus.cpu} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                  <MemoryStick className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStatus.memory.toFixed(1)}%</div>
                  <Progress value={systemStatus.memory} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Temperature</CardTitle>
                  <Thermometer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStatus.temperature.toFixed(1)}°C</div>
                  <Progress value={(systemStatus.temperature / 80) * 100} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{systemStatus.disk.toFixed(1)}%</div>
                  <Progress value={systemStatus.disk} className="mt-2" />
                  <p className="text-xs text-muted-foreground mt-1">
                    Uptime: {formatUptime(systemStatus.uptime)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and system controls</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-20 flex-col">
                    <Zap className="h-6 w-6 mb-2" />
                    <span className="text-sm">Reboot</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Settings className="h-6 w-6 mb-2" />
                    <span className="text-sm">Settings</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Workflow className="h-6 w-6 mb-2" />
                    <span className="text-sm">Workflows</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Activity className="h-6 w-6 mb-2" />
                    <span className="text-sm">Logs</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GPIO Control Tab */}
          <TabsContent value="gpio" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>GPIO Pin Control</CardTitle>
                <CardDescription>Control Raspberry Pi GPIO pins and connected devices</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {gpioPins.map((pin) => (
                    <Card key={pin.pin} className={pin.mode === 'input' ? 'opacity-75' : ''}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Pin {pin.pin}</CardTitle>
                        <CardDescription>{pin.name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <Badge variant={pin.mode === 'output' ? 'default' : 'secondary'}>
                            {pin.mode}
                          </Badge>
                          {pin.mode === 'output' && (
                            <Switch
                              checked={pin.state}
                              onCheckedChange={() => toggleGpioPin(pin.pin)}
                            />
                          )}
                          {pin.mode === 'input' && (
                            <div className={`w-3 h-3 rounded-full ${pin.state ? 'bg-green-500' : 'bg-gray-300'}`} />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>System Services</CardTitle>
                <CardDescription>Manage running services and applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {services.map((service) => (
                    <div key={service.name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)}`} />
                        <div>
                          <h3 className="font-medium">{service.name}</h3>
                          <p className="text-sm text-muted-foreground">{service.description}</p>
                          {service.cpu && service.memory && (
                            <div className="flex space-x-4 text-xs text-muted-foreground mt-1">
                              <span>CPU: {service.cpu.toFixed(1)}%</span>
                              <span>Memory: {(service.memory / 1024 / 1024).toFixed(1)}MB</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={service.status === 'running' ? 'default' : 'secondary'}>
                          {service.status}
                        </Badge>
                        <div className="flex space-x-1">
                          {service.status !== 'running' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleService(service.name, 'start')}
                            >
                              Start
                            </Button>
                          )}
                          {service.status === 'running' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleService(service.name, 'stop')}
                            >
                              Stop
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleService(service.name, 'restart')}
                          >
                            Restart
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Workflows Tab */}
          <TabsContent value="workflows" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Automation Workflows</CardTitle>
                    <CardDescription>Create and manage automated tasks and sequences</CardDescription>
                  </div>
                  <Button onClick={() => {}}>
                    Create Workflow
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Example Workflow */}
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <div>
                          <h3 className="font-medium">Morning Automation</h3>
                          <p className="text-sm text-muted-foreground">Turn on lights and start services in the morning</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="default">Active</Badge>
                        <div className="flex space-x-1">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="outline">
                            Execute
                          </Button>
                          <Button size="sm" variant="outline">
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Workflow Steps */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-muted-foreground">Steps:</div>
                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-md">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm">Turn on LED Red</span>
                        </div>
                        <div className="flex items-center space-x-2 bg-green-50 px-3 py-2 rounded-md">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm">Start Home Assistant</span>
                        </div>
                        <div className="flex items-center space-x-2 bg-yellow-50 px-3 py-2 rounded-md">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <span className="text-sm">Wait 5 seconds</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Triggers */}
                    <div className="mt-3 space-y-2">
                      <div className="text-sm font-medium text-muted-foreground">Triggers:</div>
                      <div className="flex items-center space-x-2 bg-purple-50 px-3 py-2 rounded-md">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <span className="text-sm">Schedule: 07:00 on weekdays</span>
                      </div>
                    </div>
                  </div>

                  {/* Create Workflow Form */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Workflow className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Create Your First Workflow</h3>
                    <p className="text-muted-foreground mb-4">
                      Build automated sequences by combining GPIO controls, service management, delays, and conditions.
                    </p>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-2">GPIO Control</h4>
                          <p className="text-sm text-muted-foreground">Control pins, LEDs, relays, and read sensors</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-2">Service Management</h4>
                          <p className="text-sm text-muted-foreground">Start, stop, and restart system services</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <h4 className="font-medium mb-2">Smart Triggers</h4>
                          <p className="text-sm text-muted-foreground">Schedule, GPIO events, or webhooks</p>
                        </div>
                      </div>
                      <Button>Create Workflow</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            {/* System Information */}
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
                <CardDescription>Detailed system information and specifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">System</h4>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Hostname:</span>
                        <span>raspberrypi</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Platform:</span>
                        <span>Linux</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Architecture:</span>
                        <span>ARM64</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kernel:</span>
                        <span>5.15.32-v7l+</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Memory</h4>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span>8 GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Free:</span>
                        <span>{(Math.random() * 8).toFixed(1)} GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Used:</span>
                        <span>{(Math.random() * 8).toFixed(1)} GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Processes:</span>
                        <span>{Math.floor(Math.random() * 200) + 50}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Network</h4>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ethernet:</span>
                        <span>192.168.1.100</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">WiFi:</span>
                        <span>192.168.1.101</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Load Avg:</span>
                        <span>{(Math.random() * 2).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uptime:</span>
                        <span>{formatUptime(systemStatus.uptime)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Logs */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>System Logs</CardTitle>
                    <CardDescription>Real-time system logs and events</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline">Clear Logs</Button>
                    <Button size="sm" variant="outline">Download</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {/* Log entries */}
                  <div className="flex items-start space-x-3 p-3 border-l-4 border-blue-500 bg-blue-50 rounded-r">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">System started successfully</span>
                        <span className="text-xs text-muted-foreground">1 hour ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">System initialized with uptime: 86400s</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-green-500 bg-green-50 rounded-r">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">GPIO pin 2 set to HIGH</span>
                        <span className="text-xs text-muted-foreground">30 minutes ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Pin 2 activated for 1000ms duration</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-yellow-500 bg-yellow-50 rounded-r">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">High temperature detected</span>
                        <span className="text-xs text-muted-foreground">20 minutes ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Temperature: 65°C (threshold: 60°C)</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-green-500 bg-green-50 rounded-r">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Service nginx started</span>
                        <span className="text-xs text-muted-foreground">10 minutes ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">PID: 1234, Memory: 25.6MB</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-red-500 bg-red-50 rounded-r">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Failed to connect to external service</span>
                        <span className="text-xs text-muted-foreground">5 minutes ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Service: weather-api, Error: Connection timeout</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-gray-500 bg-gray-50 rounded-r">
                    <div className="w-2 h-2 bg-gray-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Workflow execution started</span>
                        <span className="text-xs text-muted-foreground">2 minutes ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Workflow: Morning Automation, Steps: 3</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 border-l-4 border-green-500 bg-green-50 rounded-r">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Workflow execution completed</span>
                        <span className="text-xs text-muted-foreground">1 minute ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Workflow: Morning Automation, Duration: 8s, Success: true</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}