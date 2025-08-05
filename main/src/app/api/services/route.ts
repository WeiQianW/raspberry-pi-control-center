import { NextResponse } from 'next/server'

interface Service {
  name: string
  status: 'running' | 'stopped' | 'error' | 'restarting'
  description: string
  pid?: number
  memory?: number
  cpu?: number
  uptime?: number
}

export async function GET() {
  try {
    // Simulate services data - in a real implementation,
    // you would use system commands or process managers to get actual service status
    const services: Service[] = [
      { 
        name: 'nginx', 
        status: 'running', 
        description: 'Nginx web server',
        pid: 1234,
        memory: 25600000, // 25.6MB
        cpu: 0.5,
        uptime: 86400 // 1 day
      },
      { 
        name: 'postgresql', 
        status: 'running', 
        description: 'PostgreSQL database server',
        pid: 5678,
        memory: 51200000, // 51.2MB
        cpu: 1.2,
        uptime: 86400
      },
      { 
        name: 'mosquitto', 
        status: 'stopped', 
        description: 'MQTT message broker',
        pid: undefined,
        memory: undefined,
        cpu: undefined,
        uptime: undefined
      },
      { 
        name: 'home-assistant', 
        status: 'running', 
        description: 'Home automation platform',
        pid: 9012,
        memory: 256000000, // 256MB
        cpu: 5.8,
        uptime: 43200 // 12 hours
      },
      { 
        name: 'node-red', 
        status: 'restarting', 
        description: 'Flow-based programming tool',
        pid: undefined,
        memory: undefined,
        cpu: undefined,
        uptime: undefined
      },
      { 
        name: 'docker', 
        status: 'running', 
        description: 'Docker container runtime',
        pid: 3456,
        memory: 12800000, // 12.8MB
        cpu: 0.3,
        uptime: 86400
      }
    ]

    return NextResponse.json(services)
  } catch (error) {
    console.error('Error fetching services:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}