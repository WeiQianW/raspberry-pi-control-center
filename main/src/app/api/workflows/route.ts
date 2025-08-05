import { NextRequest, NextResponse } from 'next/server'

interface WorkflowStep {
  id: string
  type: 'gpio' | 'service' | 'delay' | 'condition' | 'notification'
  name: string
  config: Record<string, any>
  nextSteps: string[]
}

interface Workflow {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive' | 'running' | 'error'
  steps: WorkflowStep[]
  triggers: {
    type: 'manual' | 'schedule' | 'gpio' | 'webhook'
    config: Record<string, any>
  }[]
  createdAt: string
  updatedAt: string
  lastRun?: string
}

// In-memory storage for workflows (in a real app, you'd use a database)
let workflows: Workflow[] = [
  {
    id: '1',
    name: 'Morning Automation',
    description: 'Turn on lights and start services in the morning',
    status: 'active',
    steps: [
      {
        id: 'step1',
        type: 'gpio',
        name: 'Turn on LED Red',
        config: { pin: 2, state: true },
        nextSteps: ['step2']
      },
      {
        id: 'step2',
        type: 'service',
        name: 'Start Home Assistant',
        config: { service: 'home-assistant', action: 'start' },
        nextSteps: ['step3']
      },
      {
        id: 'step3',
        type: 'delay',
        name: 'Wait 5 seconds',
        config: { duration: 5000 },
        nextSteps: []
      }
    ],
    triggers: [
      {
        type: 'schedule',
        config: { time: '07:00', days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] }
      }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
]

export async function GET() {
  try {
    return NextResponse.json(workflows)
  } catch (error) {
    console.error('Error fetching workflows:', error)
    return NextResponse.json(
      { error: 'Failed to fetch workflows' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, steps, triggers } = body

    if (!name || !steps || !Array.isArray(steps) || steps.length === 0) {
      return NextResponse.json(
        { error: 'Name and at least one step are required' },
        { status: 400 }
      )
    }

    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      name,
      description: description || '',
      status: 'inactive',
      steps: steps.map((step: any, index: number) => ({
        ...step,
        id: step.id || `step${index + 1}`,
        nextSteps: step.nextSteps || []
      })),
      triggers: triggers || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    workflows.push(newWorkflow)
    return NextResponse.json(newWorkflow, { status: 201 })
  } catch (error) {
    console.error('Error creating workflow:', error)
    return NextResponse.json(
      { error: 'Failed to create workflow' },
      { status: 500 }
    )
  }
}