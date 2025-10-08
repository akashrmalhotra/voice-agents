import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { appendToAssistantDetail } from '@/store/app/assistantSlice'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/shimmer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AgentTab({ config }) {
  const dispatch = useDispatch()
  
  // Grab assistant details from Redux
  const assistantDetails = useSelector((state) => state?.assistantsApp?.activeDetail?.details)
  const detailStatus = useSelector((state) => state?.assistantsApp?.detailStatus)

  const firstMessage = assistantDetails?.firstMessage || ""
  const promptMessage = assistantDetails?.model?.messages?.[0]?.content || ""
  const messageMode = assistantDetails?.firstMessageMode

  // Local state
  const [firstMessageMode, setFirstMessageMode] = useState("")
  const [updatedMessage, setUpdatedMessage] = useState("")
  const [updatedPrompt, setUpdatedPrompt] = useState("")

  // Initialize local states when assistant details change
  useEffect(() => {
    setUpdatedMessage(firstMessage)
    setUpdatedPrompt(promptMessage)
    setFirstMessageMode(messageMode ?? "")
  }, [firstMessage, promptMessage, messageMode])

  // Sync local changes to Redux
  useEffect(() => {
    // Valid firstMessageMode values according to API
    const validFirstMessageModes = [
      'assistant-speaks-first',
      'assistant-speaks-first-with-model-generated-message', 
      'assistant-waits-for-user'
    ]
    
    const formattedData = {
      ...(firstMessageMode && 
          firstMessageMode !== "" && 
          validFirstMessageModes.includes(firstMessageMode) && 
          { firstMessageMode }),
      firstMessage: updatedMessage,
      // Preserve all existing LLM configuration
      model: {
        provider: assistantDetails?.model?.provider || 'google',
        model: assistantDetails?.model?.model || 'gemini-2.0-flash',
        temperature: assistantDetails?.model?.temperature || 0.5,
        maxTokens: assistantDetails?.model?.maxTokens || 250,
        emotionRecognitionEnabled: assistantDetails?.model?.emotionRecognitionEnabled || false,
        messages: [
          {
            role: "system",
            content: updatedPrompt,
          },
        ],
      },
      // Preserve all existing transcriber configuration
      transcriber: assistantDetails?.transcriber || {
        provider: 'deepgram',
        model: 'nova-3',
        language: 'multi',
      },
      // Preserve all other existing configurations
      backgroundDenoisingEnabled: assistantDetails?.backgroundDenoisingEnabled !== undefined ? assistantDetails.backgroundDenoisingEnabled : true,
      backgroundSound: assistantDetails?.backgroundSound || 'office',
      silenceTimeoutSeconds: assistantDetails?.silenceTimeoutSeconds || 10,
      firstMessageInterruptionsEnabled: assistantDetails?.firstMessageInterruptionsEnabled !== undefined ? assistantDetails.firstMessageInterruptionsEnabled : false,
      maxDurationSeconds: assistantDetails?.maxDurationSeconds || 3600,
    }

    dispatch(appendToAssistantDetail(formattedData))
  }, [firstMessageMode, updatedMessage, updatedPrompt, dispatch, assistantDetails])

  if (detailStatus === 'loading') {
    return (
      <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
      {/* First Message Mode */}
      <Card>
        <CardHeader>
          <CardTitle>First Message Mode</CardTitle>
          <p className="text-sm text-muted-foreground">Choose who initiates the conversation</p>
        </CardHeader>
        <CardContent>
          <Select 
            value={firstMessageMode} 
            onValueChange={setFirstMessageMode}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select message mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="assistant-speaks-first">Assistant speaks first</SelectItem>
              <SelectItem value="assistant-speaks-first-with-model-generated-message">Assistant speaks first (AI generated)</SelectItem>
              <SelectItem value="assistant-waits-for-user">Assistant waits for user</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Assistant Welcome Message */}
      <Card>
        <CardHeader>
          <CardTitle>Welcome Message</CardTitle>
          <p className="text-sm text-muted-foreground">The initial message from the assistant</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={updatedMessage}
            onChange={(e) => setUpdatedMessage(e.target.value)}
            placeholder="Enter the initial message from the agent..."
            className="w-full"
          />
          <p className="text-sm text-muted-foreground">
            Want to use variable names? Check out our official platform at <a href='https://callhq.ai/' className='text-primary hover:text-primary/80 underline' target='_blank' rel='noopener noreferrer'>callhq.ai</a>.
          </p>
        </CardContent>
      </Card>
      
      {/* Agent Prompt */}
      <Card>
        <CardHeader>
          <CardTitle>Agent Prompt</CardTitle>
          <p className="text-sm text-muted-foreground">Define the agent's role, personality, and behavior</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={updatedPrompt}
            onChange={(e) => setUpdatedPrompt(e.target.value)}
            placeholder="Describe the agent's role and purpose..."
            className="h-[200px] resize-none"
          />
          <p className="text-sm text-muted-foreground">
            Want to use variable names? Check out our official platform at <a href='https://callhq.ai/' className='text-primary hover:text-primary/80 underline' target='_blank' rel='noopener noreferrer'>callhq.ai</a>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
