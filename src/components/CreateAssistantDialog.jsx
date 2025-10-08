import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addAssistant, setCurrentAssistant } from '@/store/slices/assistantsSlice'
import { fetchAssistants, fetchAssistantDetail } from '@/store/app/assistantSlice'
import { createAssistant } from '@/utils/api/assistantAPI'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function CreateAssistantDialog({ open, onOpenChange, onAssistantCreated }) {
  const [assistantName, setAssistantName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const dispatch = useDispatch()

  const handleCreate = async () => {
    if (!assistantName.trim()) {
      toast.error('Please enter an assistant name')
      return
    }

    setIsCreating(true)
    
    try {
      // Create blank template payload
      const payload = {
        name: assistantName.trim(),
        voice: { 
          provider: 'CallHQ', 
          voiceId: 'Priya', 
          speed: 1 
        },
        transcriber: {
          provider: 'deepgram',
          model: 'nova-3',
          language: 'multi',
        },
        model: {
          provider: 'google',
          model: 'gemini-2.0-flash',
          temperature: 0.5,
          maxTokens: 250,
          emotionRecognitionEnabled: false,
          messages: [
            {
              role: 'system',
              content: 'This is a blank template with minimal defaults, you can change the model, temperature, and messages.',
            },
          ],
        },
        firstMessage: 'Hello.',
        firstMessageMode: 'assistant-speaks-first',
        backgroundSound: 'office',
        silenceTimeoutSeconds: 10,
        backgroundDenoisingEnabled: true,
        firstMessageInterruptionsEnabled: false,
        maxDurationSeconds: 3600,
      }

      // Create assistant via API
      const createdAssistant = await createAssistant(payload)
      
      // Refetch the complete assistants list to get the latest data
      const resultAction = await dispatch(fetchAssistants())
      
      if (fetchAssistants.fulfilled.match(resultAction)) {
        const assistantsData = resultAction.payload
        
        // Auto-select the newly created assistant
        dispatch(setCurrentAssistant(createdAssistant.id))
        
        // Fetch the details for the new assistant
        await dispatch(fetchAssistantDetail(createdAssistant.id))
        
        // Show success toast
        toast.success('Assistant created successfully!', {
          description: `${assistantName.trim()} has been created and is ready to configure.`
        })
        
        // Reset form and close dialog
        setAssistantName('')
        onOpenChange(false)
        
        // Notify parent component
        if (onAssistantCreated) {
          onAssistantCreated(createdAssistant)
        }
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('assistant-created', { 
          detail: createdAssistant 
        }))
      } else {
        throw new Error('Failed to refresh assistants list')
      }
      
    } catch (error) {
      console.error('Error creating assistant:', error)
      toast.error('Failed to create assistant', {
        description: error.message || 'Please try again.'
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleCancel = () => {
    setAssistantName('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Assistant</DialogTitle>
          <DialogDescription>
            Create a new AI assistant with custom configuration.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={assistantName}
              onChange={(e) => setAssistantName(e.target.value)}
              className="col-span-3"
              placeholder="Enter assistant name"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isCreating}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!assistantName.trim() || isCreating}>
            {isCreating ? 'Creating...' : 'Create Assistant'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
