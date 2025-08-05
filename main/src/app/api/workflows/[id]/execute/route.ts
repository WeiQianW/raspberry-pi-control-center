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

// In-memory storage (shared with other routes)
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

export async function POST(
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

    if (workflow.status !== 'active') {
      return NextResponse.json(
        { error: 'Workflow is not active' },
        { status: 400 }
      )
    }

    // Execute workflow steps
    const executionLog: string[] = []
    let currentStepId = workflow.steps[0]?.id

    while (currentStepId) {
      const step = workflow.steps.find(s => s.id === currentStepId)
      if (!step) break

      try {
        executionLog.push(`Executing step: ${step.name}`)
        
        // Simulate step execution
        await executeStep(step)
        
        executionLog.push(`Completed step: ${step.name}`)
        
        // Move to next step
        currentStepId = step.nextSteps[0] || null
      } catch (error) {
        executionLog.push(`Error in step ${step.name}: ${error}`)
        break
      }
    }

    // Update workflow last run time
    workflow.lastRun = new Date().toISOString()

    return NextResponse.json({
      success: true,
      executionLog,
      workflowId: workflow.id,
      executedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error executing workflow:', error)
    return NextResponse.json(
      { error: 'Failed to execute workflow' },
      { status: 500 }
    )
  }
}

async function executeStep(step: WorkflowStep) {
  return new Promise((resolve, reject) => {
    switch (step.type) {
      case 'gpio':
        // Simulate GPIO operation
        console.log(`GPIO Operation: Pin ${step.config.pin} set to ${step.config.state}`)
        setTimeout(resolve, 1000)
        break
      
      case 'service':
        // Simulate service operation
        console.log(`Service Operation: ${step.config.action} ${step.config.service}`)
        setTimeout(resolve, 2000)
        break
      
      case 'delay':
        // Simulate delay
        setTimeout(resolve, step.config.duration || 1000)
        break
      
      case 'condition':
        // Simulate condition check
        console.log(`Condition check: ${JSON.stringify(step.config)}`)
        setTimeout(resolve, 500)
        break
      
      case 'notification':
        // Simulate notification
        console.log(`Notification: ${step.config.message}`)
        setTimeout(resolve, 500)
        break
      
      default:
        reject(new Error(`Unknown step type: ${step.type}`))
    }
  })
}