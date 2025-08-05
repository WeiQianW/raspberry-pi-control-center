import { NextResponse } from 'next/server'

interface SystemInfo {
  hostname: string
  platform: string
  arch: string
  release: string
  nodeVersion: string
  uptime: number
  totalMemory: number
  freeMemory: number
  cpuCount: number
  networkInterfaces: Array<{
    name: string
    ip: string
    mac: string
  }>
  diskSpace: Array<{
    filesystem: string
    size: number
    used: number
    available: number
    usePercent: number
    mountpoint: string
  }>
  processes: number
  loadAverage: number[]
}

export async function GET() {
  try {
    // Simulate system information - in a real implementation,
    // you would use system-info or similar package to get real data
    const systemInfo: SystemInfo = {
      hostname: 'raspberrypi',
      platform: 'linux',
      arch: 'arm64',
      release: '5.15.32-v7l+',
      nodeVersion: '18.17.0',
      uptime: Math.floor(Math.random() * 86400),
      totalMemory: 8589934592, // 8GB
      freeMemory: Math.random() * 8589934592,
      cpuCount: 4,
      networkInterfaces: [
        {
          name: 'eth0',
          ip: '192.168.1.100',
          mac: 'b8:27:eb:12:34:56'
        },
        {
          name: 'wlan0',
          ip: '192.168.1.101',
          mac: 'b8:27:eb:12:34:57'
        }
      ],
      diskSpace: [
        {
          filesystem: '/dev/root',
          size: 64424509440, // 60GB
          used: Math.random() * 64424509440,
          available: Math.random() * 64424509440,
          usePercent: Math.random() * 100,
          mountpoint: '/'
        }
      ],
      processes: Math.floor(Math.random() * 200) + 50,
      loadAverage: [
        Math.random() * 2,
        Math.random() * 2,
        Math.random() * 2
      ]
    }

    return NextResponse.json(systemInfo)
  } catch (error) {
    console.error('Error fetching system info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch system info' },
      { status: 500 }
    )
  }
}