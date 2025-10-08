import { useState, useEffect } from 'react'
import { Provider } from 'react-redux'
import { store } from '@/store'
import { hasApiKey, getApiKey } from '@/utils/apiKeyManager'
import Sidebar from '@/components/Sidebar'
import MainContent from '@/components/MainContent'
import RightPanel from '@/components/RightPanel'
import CreateAssistantDialog from '@/components/CreateAssistantDialog'
import ApiKeySetup from '@/components/ApiKeySetup'
import ApiKeyValidator from '@/components/ApiKeyValidator'
import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'
import { Toaster } from 'sonner'
import '@/styles/theme.css'

function App() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed')
    return saved ? JSON.parse(saved) : false
  })

  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('sidebar-collapsed')
      setSidebarCollapsed(saved ? JSON.parse(saved) : false)
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleSave = () => {
    // This function is passed to RightPanel for save functionality
    // The actual save logic is handled in RightPanel component
  }

  // Show API key setup if no API key is configured
  if (!hasApiKey()) {
    return (
      <Provider store={store}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <ApiKeySetup />
        </div>
        <Toaster position="top-right" />
      </Provider>
    )
  }

  return (
    <Provider store={store}>
      <ApiKeyValidator>
        <div className="min-h-screen bg-background">
          <div className="flex h-screen min-h-screen">
            <Sidebar onCreateAssistant={() => setIsCreateDialogOpen(true)} />
            <div className="flex-1 flex flex-col lg:flex-row transition-all duration-300 ease-in-out relative">
              <div className="flex-1">
                <MainContent onCreateAssistant={() => setIsCreateDialogOpen(true)} />
              </div>
              <div className="hidden lg:block">
                <RightPanel onSave={handleSave} />
              </div>
            </div>
          </div>
          
          <CreateAssistantDialog 
            open={isCreateDialogOpen} 
            onOpenChange={setIsCreateDialogOpen}
            onAssistantCreated={(assistant) => {
              // Assistant created successfully, no additional action needed
              // The dialog already handles adding to Redux store
            }}
          />
          <Toaster position="top-right" />
        </div>
      </ApiKeyValidator>
    </Provider>
  )
}

export default App