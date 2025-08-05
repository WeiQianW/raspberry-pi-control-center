import { NextRequest, NextResponse } from 'next/server'

interface ServiceToggleRequest {
  service: string
  action: 'start' | 'stop' | 'restart'
}

export async function POST(request: NextRequest) {
  try {
    const body: ServiceToggleRequest = await request.json()
    const { service, action } = body

    if (!service || !action) {
      return NextResponse.json(
        { error: 'Service name and action are required' },
        { status: 400 }
      )
    }

    if (!['start', 'stop', 'restart'].includes(action)) {
      return NextResponse.json(
        { error: 'Action must be one of: start, stop, restart' },
        { status: 400 }
      )
    }

    // Validate service name (basic validation)
    const validServices = ['nginx', 'postgresql', 'mosquitto', 'home-assistant', 'node-red', 'docker']
    if (!validServices.includes(service)) {
      return NextResponse.json(
        { error: `Invalid service name: ${service}` },
        { status: 400 }
      )
    }

    // Simulate service control - in a real implementation,
    // you would use system commands like 'systemctl' or 'service'
    console.log(`Executing: systemctl ${action} ${service}`)

    // In a real implementation, you would:
    // const { exec } = require('child_process')
    // exec(`systemctl ${action} ${service}`, (error, stdout, stderr) => {
    //   if (error) {
    //     console.error(`Error: ${stderr}`)
    //     return
    //   }
    //   console.log(`Output: ${stdout}`)
    // })

    // Simulate response
    const newStatus = action === 'stop' ? 'stopped' : 'running'
    
    return NextResponse.json({
      success: true,
      service,
      action,
      newStatus,
      message: `Service '${service}' ${action}ed successfully`
    })
  } catch (error) {
    console.error('Error toggling service:', error)
    return NextResponse.json(
      { error: 'Failed to toggle service' },
      { status: 500 }
    )
  }
}