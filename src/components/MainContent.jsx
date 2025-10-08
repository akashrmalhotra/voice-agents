import { useSelector } from 'react-redux'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import AgentTab from './tabs/AgentTab'
import LLMTab from './tabs/LLMTab'
import TranscriberTab from './tabs/TranscriberTab'
import HeaderComponent from './HeaderComponent'
import AssistantShimmer from './AssistantShimmer'
import { Copy, Bot, Plus } from 'lucide-react'

export default function MainContent({ onCreateAssistant }) {
  // Get assistant details from the new Redux structure
  const assistantDetails = useSelector((state) => state?.assistantsApp?.activeDetail?.details)
  const detailStatus = useSelector((state) => state?.assistantsApp?.detailStatus)
  const assistants = useSelector((state) => state?.assistants?.assistants || [])
  
  if (detailStatus === 'loading') {
    return <AssistantShimmer />
  }
  
  // Show empty state when no assistants exist
  if (assistants.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center space-y-6 max-w-md mx-auto px-6">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Bot className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">No Assistants Yet</h2>
            <p className="text-muted-foreground">
              Create your first AI assistant to get started with managing your AI agents.
            </p>
          </div>
          <Button 
            onClick={onCreateAssistant}
            size="lg"
            className="w-full sm:w-auto"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Your First Assistant
          </Button>
        </div>
      </div>
    )
  }
  
  if (!assistantDetails || detailStatus === 'failed') {
    return (
      <div className="flex-1 flex items-center justify-center bg-background min-h-full">
        <div className="text-center space-y-6 max-w-md mx-auto px-6">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Bot className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">No Assistant Selected</h2>
            <p className="text-muted-foreground">
              Select an assistant from the sidebar to configure it.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Extract configuration data from the assistant details
  const assistantConfig = {
    firstMessageMode: assistantDetails.firstMessageMode || 'assistant-speaks-first',
    welcomeMessage: assistantDetails.firstMessage || '',
    roleAndPurpose: assistantDetails.prompt || '',
    responsibilities: [] // This would need to be extracted from the prompt or stored separately
  }

  const llmConfig = {
    provider: assistantDetails.model?.provider || 'google',
    model: assistantDetails.model?.model || 'gemini-2.0-flash',
    temperature: assistantDetails.model?.temperature || 0.5,
    maxTokens: assistantDetails.model?.maxTokens || 250
  }

  const transcriberConfig = {
    provider: assistantDetails.transcriber?.provider || 'deepgram',
    model: assistantDetails.transcriber?.model || 'nova-3',
    language: assistantDetails.transcriber?.language || 'multi',
    backgroundDenoising: assistantDetails.backgroundDenoisingEnabled !== undefined ? assistantDetails.backgroundDenoisingEnabled : true
  }

  return (
    <div className="flex-1 flex flex-col bg-background min-h-full">
      {/* Header Component with editable name and call functionality */}
      <HeaderComponent />

      {/* Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="agent" className="h-full flex flex-col">
          <div className="border-b border-border bg-card">
            <div className="px-4 lg:px-6">
              <TabsList className="grid w-full grid-cols-3 bg-muted/50">
                <TabsTrigger value="agent" className="text-xs lg:text-sm font-medium">
                  Agent
                </TabsTrigger>
                <TabsTrigger value="llm" className="text-xs lg:text-sm font-medium">
                  LLM
                </TabsTrigger>
                <TabsTrigger value="transcriber" className="text-xs lg:text-sm font-medium">
                  Transcriber
                </TabsTrigger>
              </TabsList>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <TabsContent value="agent" className="h-full">
              <AgentTab config={assistantConfig} />
            </TabsContent>
            <TabsContent value="llm" className="h-full">
              <LLMTab config={llmConfig} />
            </TabsContent>
            <TabsContent value="transcriber" className="h-full">
              <TranscriberTab config={transcriberConfig} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
