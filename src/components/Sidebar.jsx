import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setCurrentAssistant, setPage, setAssistants, updateAssistant } from '@/store/slices/assistantsSlice'
import { fetchAssistants, fetchAssistantDetail } from '@/store/app/assistantSlice'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Loader2, Plus, Bot, Menu, X } from 'lucide-react'
import { toast } from 'sonner'

export default function Sidebar({ onCreateAssistant }) {
  const { assistants, currentAssistantId, currentPage, itemsPerPage } = useSelector(state => state.assistants)
  const dispatch = useDispatch()
  const [isLoading, setIsLoading] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed')
    return saved ? JSON.parse(saved) : false
  })

  const totalPages = Math.ceil(assistants.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentAssistants = assistants.slice(startIndex, endIndex)

  // Load assistants from API on component mount
  useEffect(() => {
    loadAssistants()
  }, [])

  // Listen for custom sidebar toggle events
  useEffect(() => {
    const handleSidebarToggle = (event) => {
      setIsCollapsed(event.detail)
    }
    
    window.addEventListener('sidebar-toggle', handleSidebarToggle)
    return () => window.removeEventListener('sidebar-toggle', handleSidebarToggle)
  }, [])

  // Listen for assistant creation events to refetch the list
  useEffect(() => {
    const handleAssistantCreated = () => {
      loadAssistants()
    }
    
    window.addEventListener('assistant-created', handleAssistantCreated)
    return () => window.removeEventListener('assistant-created', handleAssistantCreated)
  }, [])


  const loadAssistants = async () => {
    setIsLoading(true)
    try {
      // Use the new Redux async thunk
      const resultAction = await dispatch(fetchAssistants())
      
          if (fetchAssistants.fulfilled.match(resultAction)) {
            const assistantsData = resultAction.payload
            dispatch(setAssistants(assistantsData))
            
            // Always select the first assistant when list loads
            if (assistantsData.length > 0) {
              dispatch(setCurrentAssistant(assistantsData[0].id))
              // Also fetch the details for the first assistant
              dispatch(fetchAssistantDetail(assistantsData[0].id))
            }
          } else {
        throw new Error(resultAction.payload || 'Failed to fetch assistants')
      }
    } catch (error) {
      console.error('Error loading assistants:', error)
      toast.error('Failed to load assistants', {
        description: 'Please check your connection and try again.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAssistantClick = async (assistantId) => {
    try {
      // Use the new Redux async thunk to fetch assistant details
      const resultAction = await dispatch(fetchAssistantDetail(assistantId))
      
      if (fetchAssistantDetail.fulfilled.match(resultAction)) {
        // Set as current assistant
        dispatch(setCurrentAssistant(assistantId))
      } else {
        throw new Error(resultAction.payload || 'Failed to fetch assistant details')
      }
    } catch (error) {
      console.error('Error loading assistant details:', error)
      toast.error('Failed to load assistant details', {
        description: 'Please try again.'
      })
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      dispatch(setPage(currentPage - 1))
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      dispatch(setPage(currentPage + 1))
    }
  }

  const toggleCollapse = () => {
    const newCollapsed = !isCollapsed
    setIsCollapsed(newCollapsed)
    localStorage.setItem('sidebar-collapsed', JSON.stringify(newCollapsed))
  }

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-64 lg:w-80'} bg-card border-r border-border flex flex-col h-screen min-h-screen max-h-screen transition-all duration-300 ease-in-out`}>
      {/* Header */}
      <div className="p-4 lg:p-6 border-b border-border">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div>
                <h2 className="text-base lg:text-lg font-semibold text-foreground">Assistants</h2>
                <p className="text-xs lg:text-sm text-muted-foreground hidden sm:block">Manage your AI assistants</p>
              </div>
            )}
            <Button
              onClick={toggleCollapse}
              variant="ghost"
              size="sm"
              className=""
            >
              {isCollapsed ? <Menu className="" /> : <X className="" />}
            </Button>
          </div>
          {!isCollapsed && (
            <Button 
              onClick={onCreateAssistant}
              className="w-full"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Create Assistant</span>
              <span className="sm:hidden">Create</span>
            </Button>
          )}
        </div>
      </div>

      {/* Assistants List */}
      <div className="flex-1 overflow-y-auto p-2 lg:p-4 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            {!isCollapsed && <span className="ml-2 text-muted-foreground">Loading assistants...</span>}
          </div>
        ) : (
          <div className="space-y-2">
            {currentAssistants.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                {!isCollapsed && (
                  <>
                    <p className="text-muted-foreground font-medium">No assistants found</p>
                    <p className="text-sm text-muted-foreground">Create your first assistant to get started</p>
                  </>
                )}
              </div>
            ) : (
              currentAssistants.map((assistant) => (
                <div
                  key={assistant.id}
                  className={`${isCollapsed ? 'p-2' : 'p-2 lg:p-3'} rounded-lg border cursor-pointer transition-all duration-200 ${
                    currentAssistantId === assistant.id 
                      ? 'bg-primary/10 border-primary text-primary' 
                      : 'border-border hover:bg-muted/50'
                  }`}
                  onClick={() => handleAssistantClick(assistant.id)}
                  title={isCollapsed ? assistant.name : undefined}
                >
                  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-2 lg:space-x-3'}`}>
                    <div className={`${isCollapsed ? 'p-2' : 'p-1.5 lg:p-2'} rounded-md ${
                      currentAssistantId === assistant.id 
                        ? 'bg-primary/20' 
                        : 'bg-muted'
                    }`}>
                      <Bot className={`${isCollapsed ? 'h-4 w-4' : 'h-3 w-3 lg:h-4 lg:w-4'}`} />
                    </div>
                    {!isCollapsed && (
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate text-sm lg:text-base">{assistant.name}</p>
                        <p className="text-xs text-muted-foreground hidden sm:block">
                          {assistant.status ? 'Active' : 'Inactive'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && !isCollapsed && (
        <div className="p-2 lg:p-4 border-t border-border">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevPage}
              disabled={currentPage === 1 || isLoading}
              className="text-xs lg:text-sm"
            >
              <ChevronLeft className="h-3 w-3 lg:h-4 lg:w-4" />
              <span className="hidden sm:inline ml-1">Prev</span>
            </Button>
            <span className="text-xs lg:text-sm text-muted-foreground">
              {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={currentPage === totalPages || isLoading}
              className="text-xs lg:text-sm"
            >
              <span className="hidden sm:inline mr-1">Next</span>
              <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
