import { NextRequest, NextResponse } from 'next/server'

interface ToggleRequest {
  pin: number
  state?: boolean
}

export async function POST(request: NextRequest) {
  try {
    const body: ToggleRequest = await request.json()
    const { pin, state } = body

    if (typeof pin !== 'number' || pin < 1 || pin > 40) {
      return NextResponse.json(
        { error: 'Invalid pin number. Must be between 1 and 40.' },
        { status: 400 }
      )
    }

    // Simulate GPIO toggle - in a real implementation,
    // you would use the 'onoff' or 'rpio' package to control actual GPIO pins
    console.log(`Toggling GPIO pin ${pin} to state: ${state !== undefined ? state : 'toggle'}`)

    // Simulate response
    const newState = state !== undefined ? state : Math.random() > 0.5
    
    // In a real implementation, you would:
    // const Gpio = require('onoff').Gpio
    // const gpio = new Gpio(pin, 'out')
    // gpio.writeSync(newState ? 1 : 0)
    // gpio.unexport()

    return NextResponse.json({
      success: true,
      pin,
      state: newState,
      message: `GPIO pin ${pin} set to ${newState ? 'HIGH' : 'LOW'}`
    })
  } catch (error) {
    console.error('Error toggling GPIO pin:', error)
    return NextResponse.json(
      { error: 'Failed to toggle GPIO pin' },
      { status: 500 }
    )
  }
}