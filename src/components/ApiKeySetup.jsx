import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { setApiKey, getApiKey, hasApiKey } from '@/utils/apiKeyManager'
import { testApiKey } from '@/utils/api/apiKey'
import { Check, Key, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function ApiKeySetup() {
  const [apiKey, setApiKeyValue] = useState(getApiKey())
  const [isValid, setIsValid] = useState(hasApiKey())
  const [showSuccess, setShowSuccess] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  const handleSave = async () => {
    if (!apiKey.trim()) return
    
    setIsValidating(true)
    
    try {
      const result = await testApiKey(apiKey.trim())
      
      if (result.isValid) {
        setApiKey(apiKey.trim())
        setIsValid(true)
        setShowSuccess(true)
        
        // Show success toast
        toast.success('API key validated successfully!', {
          description: 'Redirecting to assistant page...',
          duration: 2000,
        })
        
        // Redirect to assistant page after a short delay
        setTimeout(() => {
          window.location.reload() // This will trigger the main app to show
        }, 1500)
      } else {
        // Show error toast
        toast.error('Invalid API Key', {
          description: result.message || 'Please check your API key and try again.',
          duration: 4000,
        })
        
        setIsValid(false)
      }
    } catch (error) {
      // Show error toast
      toast.error('Validation Failed', {
        description: 'Failed to validate API key. Please check your connection.',
        duration: 4000,
      })
      
      setIsValid(false)
    } finally {
      setIsValidating(false)
    }
  }

  const handleClear = () => {
    setApiKey('')
    setApiKeyValue('')
    setIsValid(false)
  }

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Key className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold">API Key Setup</h3>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="api-key">CallHQ API Key</Label>
          <Input
            id="api-key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKeyValue(e.target.value)}
            placeholder="Enter your CallHQ API key"
            className="font-mono text-sm"
          />
          <p className="text-xs text-gray-600">
            Your API key is stored locally and used for all API requests.
          </p>
        </div>

        <div className="flex space-x-2">
          <Button 
            onClick={handleSave}
            disabled={!apiKey.trim() || isValidating}
            className="flex-1"
          >
            {isValidating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {showSuccess && <Check className="h-4 w-4 mr-2" />}
            {isValidating ? 'Validating...' : showSuccess ? 'Saved!' : 'Save API Key'}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleClear}
            disabled={!apiKey || isValidating}
          >
            Clear
          </Button>
        </div>


        {isValid && (
          <div className="flex items-center space-x-2 text-green-600 text-sm">
            <Check className="h-4 w-4" />
            <span>API key is configured</span>
          </div>
        )}
      </div>
    </Card>
  )
}
