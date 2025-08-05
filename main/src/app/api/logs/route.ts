import { NextRequest, NextResponse } from 'next/server'

interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'debug'
  source: string
  message: string
  details?: Record<string, any>
}

// In-memory log storage (in a real app, you'd read from actual log files)
const logs: LogEntry[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    level: 'info',
    source: 'system',
    message: 'System started successfully',
    details: { uptime: 86400, version: '1.0.0' }
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    level: 'info',
    source: 'gpio',
    message: 'GPIO pin 2 set to HIGH',
    details: { pin: 2, state: true, duration: 1000 }
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 1200000).toISOString(),
    level: 'warning',
    source: 'temperature',
    message: 'High temperature detected',
    details: { temperature: 65, threshold: 60 }
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    level: 'info',
    source: 'service',
    message: 'Service nginx started',
    details: { service: 'nginx', pid: 1234, memory: 25600000 }
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 300000).toISOString(),
    level: 'error',
    source: 'network',
    message: 'Failed to connect to external service',
    details: { service: 'weather-api', error: 'Connection timeout' }
  },
  {
    id: '6',
    timestamp: new Date(Date.now() - 120000).toISOString(),
    level: 'debug',
    source: 'workflow',
    message: 'Workflow execution started',
    details: { workflow: 'Morning Automation', steps: 3 }
  },
  {
    id: '7',
    timestamp: new Date(Date.now() - 60000).toISOString(),
    level: 'info',
    source: 'workflow',
    message: 'Workflow execution completed',
    details: { workflow: 'Morning Automation', duration: 8000, success: true }
  }
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const level = searchParams.get('level') as LogEntry['level'] | null
    const source = searchParams.get('source') || null
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')

    let filteredLogs = [...logs]

    // Filter by level if specified
    if (level && ['info', 'warning', 'error', 'debug'].includes(level)) {
      filteredLogs = filteredLogs.filter(log => log.level === level)
    }

    // Filter by source if specified
    if (source) {
      filteredLogs = filteredLogs.filter(log => log.source === source)
    }

    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    // Apply pagination
    const paginatedLogs = filteredLogs.slice(offset, offset + limit)

    return NextResponse.json({
      logs: paginatedLogs,
      total: filteredLogs.length,
      offset,
      limit,
      hasMore: offset + limit < filteredLogs.length
    })
  } catch (error) {
    console.error('Error fetching logs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch logs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { level, source, message, details } = body

    if (!level || !source || !message) {
      return NextResponse.json(
        { error: 'Level, source, and message are required' },
        { status: 400 }
      )
    }

    const newLog: LogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      level: level as LogEntry['level'],
      source,
      message,
      details
    }

    logs.unshift(newLog) // Add to beginning of array

    return NextResponse.json(newLog, { status: 201 })
  } catch (error) {
    console.error('Error creating log entry:', error)
    return NextResponse.json(
      { error: 'Failed to create log entry' },
      { status: 500 }
    )
  }
}