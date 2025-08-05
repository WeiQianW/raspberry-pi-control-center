import { NextResponse } from 'next/server'

interface SystemStatus {
  cpu: number
  memory: {
    total: number
    used: number
    free: number
    percentage: number
  }
  temperature: number
  disk: {
    total: number
    used: number
    free: number
    percentage: number
  }
  uptime: number
  hostname: string
  platform: string
  arch: string
}

export async function GET() {
  try {
    // Simulate system information - in a real implementation, 
    // you would use system-info or similar package to get real data
    const systemStatus: SystemStatus = {
      cpu: Math.random() * 100,
      memory: {
        total: 8589934592, // 8GB
        used: Math.random() * 8589934592,
        free: Math.random() * 8589934592,
        percentage: Math.random() * 100
      },
      temperature: 40 + Math.random() * 20, // 40-60°C
      disk: {
        total: 64424509440, // 60GB
        used: Math.random() * 64424509440,
        free: Math.random() * 64424509440,
        percentage: Math.random() * 100
      },
      uptime: Math.floor(Math.random() * 86400), // Random uptime in seconds
      hostname: 'raspberrypi',
      platform: 'linux',
      arch: 'arm64'
    }

    return NextResponse.json(systemStatus)
  } catch (error) {
    console.error('Error fetching system status:', error)
    return NextResponse.json(
      { error: 'Failed to fetch system status' },
      { status: 500 }
    )
  }
}