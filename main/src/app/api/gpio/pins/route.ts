import { NextResponse } from 'next/server'

interface GPIOPin {
  pin: number
  name: string
  state: boolean
  mode: 'input' | 'output'
  description?: string
}

export async function GET() {
  try {
    // Simulate GPIO pins data - in a real implementation,
    // you would use the 'onoff' or 'rpio' package to interact with actual GPIO pins
    const gpioPins: GPIOPin[] = [
      { pin: 2, name: 'LED Red', state: false, mode: 'output', description: 'Red LED indicator' },
      { pin: 3, name: 'LED Green', state: false, mode: 'output', description: 'Green LED indicator' },
      { pin: 4, name: 'LED Blue', state: false, mode: 'output', description: 'Blue LED indicator' },
      { pin: 17, name: 'Relay 1', state: false, mode: 'output', description: 'Relay control 1' },
      { pin: 18, name: 'Relay 2', state: false, mode: 'output', description: 'Relay control 2' },
      { pin: 27, name: 'Sensor 1', state: false, mode: 'input', description: 'Digital sensor input 1' },
      { pin: 22, name: 'Sensor 2', state: false, mode: 'input', description: 'Digital sensor input 2' },
      { pin: 23, name: 'Button 1', state: false, mode: 'input', description: 'Push button input' },
      { pin: 24, name: 'Motion Sensor', state: false, mode: 'input', description: 'PIR motion sensor' },
      { pin: 25, name: 'Buzzer', state: false, mode: 'output', description: 'Piezo buzzer' }
    ]

    return NextResponse.json(gpioPins)
  } catch (error) {
    console.error('Error fetching GPIO pins:', error)
    return NextResponse.json(
      { error: 'Failed to fetch GPIO pins' },
      { status: 500 }
    )
  }
}