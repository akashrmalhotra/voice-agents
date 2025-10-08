import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { appendToAssistantDetail } from '@/store/app/assistantSlice'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Skeleton } from '@/components/ui/shimmer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { LLM_CONFIG } from '@/utils/llm_config'

export default function LLMTab({ config }) {
  const dispatch = useDispatch()
  
  const assistantDetails = useSelector(
    (state) => state?.assistantsApp?.activeDetail?.details
  )
  const detailStatus = useSelector((state) => state?.assistantsApp?.detailStatus)

  // Extract values safely from Redux state with fallbacks
  const reduxModel = assistantDetails?.model || {}
  const initialProvider = reduxModel?.provider
  const initialModel = reduxModel?.model
  const initialTemperature = typeof reduxModel?.temperature === 'number' ? reduxModel?.temperature : 0.5
  const initialMaxTokens = typeof reduxModel?.maxTokens === 'number' ? reduxModel?.maxTokens : 50

  const providers = Object.keys(LLM_CONFIG)
  const defaultProvider = providers.includes(initialProvider) ? initialProvider : providers[0]

  // Local states
  const [selectedProvider, setSelectedProvider] = useState(defaultProvider)
  const [selectedModel, setSelectedModel] = useState('')
  const [temperature, setTemperature] = useState(initialTemperature)
  const [maxTokens, setMaxTokens] = useState(initialMaxTokens >= 50 ? initialMaxTokens : 50)
  const [maxTokensInput, setMaxTokensInput] = useState(String(maxTokens))

  // Model options based on provider from config
  const getModels = (provider) => {
    if (LLM_CONFIG[provider] && LLM_CONFIG[provider].models) {
      return Object.keys(LLM_CONFIG[provider].models)
    }
    return []
  }

  // Get model display name from model ID
  const getModelDisplayName = (provider, modelId) => {
    if (LLM_CONFIG[provider] && LLM_CONFIG[provider].models) {
      const models = LLM_CONFIG[provider].models
      for (const [displayName, id] of Object.entries(models)) {
        if (id === modelId) {
          return displayName
        }
      }
    }
    return null
  }

  const availableModels = getModels(selectedProvider)
  const modelDisplayName = getModelDisplayName(selectedProvider, initialModel)
  const defaultModel = modelDisplayName || availableModels[0]

  // Initialize model when provider changes
  useEffect(() => {
    setSelectedModel(defaultModel)
  }, [selectedProvider, defaultModel])

  // Sync Redux model - find display name for the model ID
  useEffect(() => {
    if (initialModel && selectedProvider) {
      const displayName = getModelDisplayName(selectedProvider, initialModel)
      if (displayName) {
        setSelectedModel(displayName)
      } else if (availableModels.length > 0) {
        setSelectedModel(availableModels[0])
      }
    } else if (availableModels.length > 0) {
      setSelectedModel(availableModels[0])
    }
  }, [initialModel, selectedProvider, availableModels])

  // Dispatch to Redux on change
  useEffect(() => {
    const formattedData = {
      // Preserve all existing agent configuration
      firstMessageMode: assistantDetails?.firstMessageMode || 'assistant-speaks-first',
      firstMessage: assistantDetails?.firstMessage || '',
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
      // Update only LLM configuration
      model: {
        provider: selectedProvider,
        model: LLM_CONFIG[selectedProvider]?.models[selectedModel] || selectedModel,
        maxTokens,
        temperature,
        emotionRecognitionEnabled: assistantDetails?.model?.emotionRecognitionEnabled || false,
        messages: assistantDetails?.model?.messages || [
          {
            role: "system",
            content: "This is a blank template with minimal defaults, you can change the model, temperature, and messages.",
          },
        ],
      },
    }
    dispatch(appendToAssistantDetail(formattedData))
  }, [selectedProvider, selectedModel, maxTokens, temperature, dispatch, assistantDetails])

  // Max Tokens Validation
  const validateMaxTokens = () => {
    const val = Number(maxTokensInput)
    if (isNaN(val) || val < 50 || val > 4000) {
      toast.error('Max tokens must be a number between 50 and 4000.')
      setMaxTokensInput(String(maxTokens)) // revert
      return
    }
    setMaxTokens(val) // valid
  }

  if (detailStatus === 'loading') {
    return (
      <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-6 w-full" />
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-36" />
          </div>
          <div className="flex items-center space-x-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
      {/* Choose LLM Model */}
      <Card>
        <CardHeader>
          <CardTitle>LLM Model</CardTitle>
          <p className="text-sm text-muted-foreground">Select the language model for your assistant</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-foreground mb-2 block">Provider</Label>
              <Select 
                value={selectedProvider} 
                onValueChange={setSelectedProvider}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map(provider => (
                    <SelectItem key={provider} value={provider}>
                      {provider.charAt(0).toUpperCase() + provider.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium text-foreground mb-2 block">Model</Label>
              <Select 
                value={selectedModel} 
                onValueChange={setSelectedModel}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map(model => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Choose the LLM that will power your agent's reasoning and responses.
          </p>
        </CardContent>
      </Card>

      {/* Temperature */}
      <Card>
        <CardHeader>
          <CardTitle>Temperature</CardTitle>
          <p className="text-sm text-muted-foreground">Control the creativity and randomness of responses</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="px-2">
            <Slider
              value={[temperature]}
              onValueChange={([value]) => setTemperature(value)}
              max={1}
              min={0}
              step={0.01}
              className="w-full"
            />
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Conservative (0.0)</span>
            <span className="font-medium text-foreground bg-muted px-2 py-1 rounded">
              {temperature.toFixed(2)}
            </span>
            <span>Creative (1.0)</span>
          </div>
          <div className="grid grid-cols-5 gap-2 text-xs text-muted-foreground">
            <span className="text-center">0.0</span>
            <span className="text-center">0.25</span>
            <span className="text-center">0.5</span>
            <span className="text-center">0.75</span>
            <span className="text-center">1.0</span>
          </div>
          <div className="bg-muted/50 p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Current setting:</strong> {temperature < 0.3 ? 'Conservative' : temperature < 0.7 ? 'Balanced' : 'Creative'} 
              {temperature < 0.3 && ' - More focused and deterministic responses'}
              {temperature >= 0.3 && temperature < 0.7 && ' - Balanced creativity and consistency'}
              {temperature >= 0.7 && ' - More creative and varied responses'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Max Tokens */}
      <Card>
        <CardHeader>
          <CardTitle>Max Tokens</CardTitle>
          <p className="text-sm text-muted-foreground">Maximum response length per turn</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Input
              type="number"
              value={maxTokensInput}
              onChange={(e) => setMaxTokensInput(e.target.value)}
              onBlur={validateMaxTokens}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  validateMaxTokens();
                }
              }}
              placeholder="Enter max tokens"
              min={50}
              max={4000}
              className="w-32"
            />
            <span className="text-sm text-muted-foreground">tokens</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Maximum tokens the assistant can generate per response.
            {maxTokens < 50 && (
              <span className="text-destructive font-medium ml-1">
                (Minimum: 50 tokens)
              </span>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
