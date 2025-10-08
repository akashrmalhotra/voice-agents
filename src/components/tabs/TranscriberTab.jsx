import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { appendToAssistantDetail } from '@/store/app/assistantSlice'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/shimmer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TRANSCRIBER_CONFIG } from '@/utils/transcriber_config'

export default function TranscriberTab({ config }) {
  const dispatch = useDispatch()
  const assistantDetails = useSelector((state) => state?.assistantsApp?.activeDetail?.details || {})
  const detailStatus = useSelector((state) => state?.assistantsApp?.detailStatus)

  const [selectedProvider, setSelectedProvider] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [enableBackgroundNoise, setEnableBackgroundNoise] = useState(false)

  const transcribers = Object.keys(TRANSCRIBER_CONFIG)
  
  // Get models and languages based on selected provider
  const getModels = (provider) => {
    if (TRANSCRIBER_CONFIG[provider] && TRANSCRIBER_CONFIG[provider].models) {
      return TRANSCRIBER_CONFIG[provider].models
    }
    return []
  }
  
  const getLanguages = (provider) => {
    if (TRANSCRIBER_CONFIG[provider] && TRANSCRIBER_CONFIG[provider].languages) {
      return TRANSCRIBER_CONFIG[provider].languages
    }
    return []
  }
  
  const models = getModels(selectedProvider)
  const languages = getLanguages(selectedProvider)

  useEffect(() => {
    if (assistantDetails?.transcriber) {
      setSelectedProvider(assistantDetails.transcriber.provider || '')
      setSelectedModel(assistantDetails.transcriber.model || '')
      setSelectedLanguage(assistantDetails.transcriber.language || '')
      setEnableBackgroundNoise(!!assistantDetails.backgroundDenoisingEnabled)
    }
  }, [assistantDetails])

  useEffect(() => {
    if (!selectedProvider) return

    dispatch(
      appendToAssistantDetail({
        // Preserve all existing agent configuration
        firstMessageMode: assistantDetails?.firstMessageMode || 'assistant-speaks-first',
        firstMessage: assistantDetails?.firstMessage || '',
        // Preserve all existing LLM configuration
        model: assistantDetails?.model || {
          provider: 'google',
          model: 'gemini-2.0-flash',
          temperature: 0.5,
          maxTokens: 250,
          emotionRecognitionEnabled: false,
          messages: [
            {
              role: "system",
              content: "This is a blank template with minimal defaults, you can change the model, temperature, and messages.",
            },
          ],
        },
        // Preserve all other existing configurations
        backgroundSound: assistantDetails?.backgroundSound || 'office',
        silenceTimeoutSeconds: assistantDetails?.silenceTimeoutSeconds || 10,
        firstMessageInterruptionsEnabled: assistantDetails?.firstMessageInterruptionsEnabled !== undefined ? assistantDetails.firstMessageInterruptionsEnabled : false,
        maxDurationSeconds: assistantDetails?.maxDurationSeconds || 3600,
        // Update only transcriber configuration
        transcriber: {
          provider: selectedProvider,
          model: selectedModel,
          language: selectedLanguage,
        },
        backgroundDenoisingEnabled: enableBackgroundNoise
      })
    )
  }, [selectedProvider, selectedModel, selectedLanguage, enableBackgroundNoise, dispatch, assistantDetails])

  if (detailStatus === 'loading') {
    return (
      <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div className="space-y-1">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-6 w-11 rounded-full" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 lg:space-y-8">
      {/* Choose Transcriber */}
      <Card>
        <CardHeader>
          <CardTitle>Speech Recognition</CardTitle>
          <p className="text-sm text-muted-foreground">Configure how the assistant processes speech</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-foreground mb-2 block">Provider</Label>
              <Select 
                value={selectedProvider} 
                onValueChange={(value) => {
                  setSelectedProvider(value)
                  setSelectedModel('')
                  setSelectedLanguage('')
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {transcribers.map(provider => (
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
                disabled={!selectedProvider}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map(model => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">Language</Label>
            <Select 
              value={selectedLanguage} 
              onValueChange={setSelectedLanguage}
              disabled={!selectedProvider}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map(language => (
                  <SelectItem key={language} value={language}>
                    {language.charAt(0).toUpperCase() + language.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Background Denoising */}
      <Card>
        <CardHeader>
          <CardTitle>Audio Processing</CardTitle>
          <p className="text-sm text-muted-foreground">Configure audio quality settings</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-foreground">Background Noise Filtering</Label>
              <p className="text-sm text-muted-foreground">
                Filter background noise while the user is talking
              </p>
            </div>
            <Switch
              checked={enableBackgroundNoise}
              onCheckedChange={setEnableBackgroundNoise}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}