import { useState, useEffect, useCallback, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { deleteAssistant } from '@/store/slices/assistantsSlice'
import { saveAssistantDetail, deleteAssistant as deleteAssistantRedux } from '@/store/app/assistantSlice'
import { updateAssistant as updateAssistantAPI, deleteAssistantID } from '@/utils/api/assistantAPI'
import { createSession } from '@/utils/api/sessionAPI'
import { chatApi } from '@/utils/api/chatApi'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import ChatWidget from './chatWidget/ChatWidget'
import ConfirmationDialog from './ConfirmationDialog'
import PlaceOutbondCall from './PlaceOutbondCall'
import { 
  Save, 
  Trash2, 
  ExternalLink, 
  MessageSquare, 
  Phone,
  PhoneOff,
  Users,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

export default function RightPanel({ onSave }) {
  const { assistants, currentAssistantId } = useSelector(state => state.assistants)
  const assistantDetails = useSelector((state) => state?.assistantsApp?.activeDetail?.details)
  const dispatch = useDispatch()
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showCallModal, setShowCallModal] = useState(false)
  const [currentSession, setCurrentSession] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [startWebCall, setStartWebCall] = useState(false);
  const [isStartWebCall, setIsStartWebCall] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showVariableModal, setShowVariableModal] = useState(false);
  
  // Call duration timer - moved to top level
  useEffect(() => {
    let timer;
    if (startWebCall) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [startWebCall]);
  
  const currentAssistant = assistants.find(a => a.id === currentAssistantId)
  
  if (!currentAssistant || !assistantDetails) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">No assistant selected</p>
        </div>
      </div>
    )
  }

  const handleSave = async () => {
    if (!currentAssistantId) return
    
    setIsSaving(true)
    try {
      // Use the new Redux async thunk for saving
      await dispatch(saveAssistantDetail({ 
        assistantId: currentAssistantId, 
        userOrgId: null // You might need to get this from state
      })).unwrap()
      
      toast.success('Assistant updated successfully!', {
        description: `${assistantDetails.name || currentAssistant.name} has been saved.`
      })
      
      if (onSave) {
        onSave()
      }
      
    } catch (error) {
      console.error('Error updating assistant:', error)
      toast.error('Failed to update assistant', {
        description: error.message || 'Please try again.'
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteClick = () => {
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    setIsDeleting(true)
    try {
      // Call the API to delete the assistant
      await deleteAssistantID(currentAssistantId)
      
      // Update Redux state
      dispatch(deleteAssistant(currentAssistantId))
      
      // Also update the assistantsApp slice
      dispatch(deleteAssistantRedux({ assistantId: currentAssistantId }))
      
      toast.success('Assistant deleted successfully!', {
        description: `${currentAssistant.name} has been removed.`
      })
      
      // Close dialog
      setShowDeleteDialog(false)
      
    } catch (error) {
      console.error('Error deleting assistant:', error)
      toast.error('Failed to delete assistant', {
        description: error.message || 'Please try again.'
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const createChatSession = async () => {
    try {
      const sessionPayload = {
        name: assistantDetails?.name || "Chat Session",
        assistantId: currentAssistantId
      };
      
      const sessionResponse = await createSession(sessionPayload);
      setCurrentSession(sessionResponse.session);
      return sessionResponse.session;
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error('Failed to create chat session');
      throw error;
    }
  };

  const onSendMessage = async (messages) => {
    try {
      // Create session if it doesn't exist
      let session = currentSession;
      if (!session) {
        session = await createChatSession();
      }

      // Get the last user message
      const lastMessage = messages[messages.length - 1];
      
      // Prepare chat payload
      const chatPayload = {
        sessionId: session.id,
        input: lastMessage.content,
        assistantOverrides: {
          model: {
            provider: "google",
            model: "gemini-2.0-flash"
          }
        }
      };

      // Call chat API
      const chatResponse = await chatApi(chatPayload);
      
      // Store both user and assistant messages
      const userMessage = {
        role: 'user',
        content: lastMessage.content
      };
      
      const assistantMessage = {
        role: 'assistant',
        content: chatResponse.chat.output[0].content
      };
      
      // Update chat messages state with both messages
      setChatMessages(prev => {
        // Check if user message already exists to avoid duplicates
        const lastStoredMessage = prev[prev.length - 1];
        if (lastStoredMessage && lastStoredMessage.role === 'user' && lastStoredMessage.content === userMessage.content) {
          // User message already exists, just add assistant message
          return [...prev, assistantMessage];
        } else {
          // Add both user and assistant messages
          return [...prev, userMessage, assistantMessage];
        }
      });
      
      return assistantMessage.content;
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      throw error;
    }
  };

  // Web call functionality
  const startCall = (e) => {
    e.preventDefault();

    const firstMessage = assistantDetails?.firstMessage || '';
    const promptMessage = assistantDetails?.model?.messages?.[0]?.content || '';

    const extractVars = (text) =>
      (text.match(/{{\s*([\w\d_]+)\s*}}/g) || []).map((v) => v.replace(/{{\s*|\s*}}/g, ''));

    const variables = Array.from(new Set([...extractVars(firstMessage), ...extractVars(promptMessage)]));

    if (variables.length > 0) {
      setShowVariableModal(true);
    } else {
      triggerWebCall({});
    }
  };

  const triggerWebCall = async (variables) => {
    // For now, just show a placeholder since we don't have Vapi integration
    toast.info('Web call functionality will be implemented with Vapi integration');
    setStartWebCall(true);
    setTimeout(() => setStartWebCall(false), 3000);
  };

  const stopCall = () => {
    setStartWebCall(false);
    setCallDuration(0);
  };

  const handleVariableSubmit = (filledVariables) => {
    setShowVariableModal(false);
    triggerWebCall(filledVariables);
  };

  const formatDuration = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col h-screen">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">Actions</h3>
          <p className="text-sm text-muted-foreground">Manage your assistant</p>
        </div>

      

        {/* Save/Delete Actions */}
        <Card className="p-4">
          <div className="space-y-3">
            <Button 
              onClick={handleSave}
              disabled={isSaving}
              className="w-full"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
            <Button 
              onClick={() => setShowCallModal(true)}
              className="w-full"
            >
              <Phone className="h-4 w-4 mr-2" />
              Get call from agent
            </Button>
           
          </div>
        </Card>

       

        {/* Testing Options */}
        <Card className="p-4">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-sm mb-2">
                Have a chat with your agent to test & experience it 
              </h3>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                onClick={() => {
                  if (!showChat) {
                    // Reset session and messages when starting new chat
                    setCurrentSession(null);
                    setChatMessages([]);
                  }
                  setShowChat(!showChat);
                }}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Test your prompts via chat
              </Button>
            </div>
            
            {/* <div>
              <h3 className="font-medium text-sm mb-2">
                Have a web call with your agent to test & experience it 
              </h3>
              <Button 
                onClick={startWebCall ? stopCall : startCall}
                className={`w-full ${
                  startWebCall 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                } text-white`}
              >
                {isStartWebCall ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : startWebCall ? (
                  <>
                    <PhoneOff className="h-4 w-4 mr-2" />
                    End web call ({formatDuration(callDuration)})
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    Start web call
                  </>
                )}
              </Button>
            </div> */}
          </div>
        </Card>
      </div>

          {/* Chat Widget */}
          {showChat && (
            <ChatWidget
              onSendMessage={onSendMessage}
              onClose={() => {
                setShowChat(false);
                setCurrentSession(null);
                setChatMessages([]);
              }}
              messages={chatMessages}
            />
          )}

          {/* Delete Confirmation Dialog */}
          <ConfirmationDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
            title="Delete Assistant"
            description={`Are you sure you want to delete "${currentAssistant?.name}"? This action cannot be undone.`}
            confirmText="Delete Assistant"
            cancelText="Cancel"
            variant="destructive"
            onConfirm={handleDeleteConfirm}
            isLoading={isDeleting}
          />

          {/* Place Outbound Call Modal */}
          {showCallModal && (
            <PlaceOutbondCall
              activeAssistantId={currentAssistantId}
              onClose={() => setShowCallModal(false)}
            />
          )}
        </div>
      )
    }
