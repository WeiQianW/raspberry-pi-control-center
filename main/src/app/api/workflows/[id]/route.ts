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

// In-memory storage (shared with the main route)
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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const workflow = workflows.find(w => w.id === params.id)
    
    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(workflow)
  } catch (error) {
    console.error('Error fetching workflow:', error)
    return NextResponse.json(
      { error: 'Failed to fetch workflow' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, description, steps, triggers, status } = body

    const workflowIndex = workflows.findIndex(w => w.id === params.id)
    
    if (workflowIndex === -1) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      )
    }

    const updatedWorkflow: Workflow = {
      ...workflows[workflowIndex],
      name: name || workflows[workflowIndex].name,
      description: description || workflows[workflowIndex].description,
      status: status || workflows[workflowIndex].status,
      steps: steps || workflows[workflowIndex].steps,
      triggers: triggers || workflows[workflowIndex].triggers,
      updatedAt: new Date().toISOString()
    }

    workflows[workflowIndex] = updatedWorkflow
    return NextResponse.json(updatedWorkflow)
  } catch (error) {
    console.error('Error updating workflow:', error)
    return NextResponse.json(
      { error: 'Failed to update workflow' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const workflowIndex = workflows.findIndex(w => w.id === params.id)
    
    if (workflowIndex === -1) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      )
    }

    workflows.splice(workflowIndex, 1)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting workflow:', error)
    return NextResponse.json(
      { error: 'Failed to delete workflow' },
      { status: 500 }
    )
  }
}