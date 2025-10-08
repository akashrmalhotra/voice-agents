import React, { useEffect, useState, useRef } from 'react';
import { Copy, Settings, LogOut, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import { updateAssistant } from '../utils/api/assistantAPI'; 
import { useDispatch } from 'react-redux';
import { fetchAssistantDetail } from '../store/app/assistantSlice';
import { removeApiKey } from '../utils/apiKeyManager';
import ThemeCustomizer from './ThemeCustomizer';

function HeaderComponent({
    language,
    onChangeLanguage,
    voiceName,
    onChangeVoice,
    costData,
    onGetCall,
    onSetInbound,
}) {
    const activeDetails = useSelector((state) => state?.assistantsApp?.activeDetail || {});
    const [agent, setAgent] = useState(activeDetails?.details?.name || '');
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const editableRef = useRef(null);
    const debounceTimeout = useRef(null);
    const prevAgentName = useRef(agent);
    const dispatch = useDispatch();
    const orgIsSubscribed = useSelector((state) => state?.orgData?.orgData?.organization?.isSubscribed)

    useEffect(() => {
        setAgent(activeDetails?.details?.name || '');
        prevAgentName.current = activeDetails?.details?.name || '';
    }, [activeDetails?.details?.name,]);

    useEffect(() => {
        if (editableRef.current && editableRef.current.textContent !== agent) {
            editableRef.current.textContent = agent;
        }
    }, [agent]);

    const handleCopy = () => {

        navigator.clipboard.writeText(activeDetails?.assistant?.id).then(() => {
            toast.success("Assistant ID copied to clipboard");
        });
    };

    const handleDebouncedUpdate = (newName) => {
        const assistantId = activeDetails?.id || activeDetails?.details?.id;
        if (!assistantId || newName === prevAgentName.current) return;

        updateAssistant(assistantId, { name: newName })
        .then(() => {
            toast.success("Assistant name updated successfully!", {
                description: "The assistant name has been saved."
            });
            prevAgentName.current = newName;

            dispatch(fetchAssistantDetail(assistantId));
        })
            .catch((err) => {
                toast.error("Failed to update agent name");
                console.error("API update error:", err);
            });

    };

    const handleAgentNameChange = (newName) => {
        setAgent(newName);

        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        debounceTimeout.current = setTimeout(() => {
            handleDebouncedUpdate(newName);
        }, 1000);
    };

    const handleLogout = () => {
        // Set loading state
        setIsLoggingOut(true);
        
        // Clear API key from storage immediately
        removeApiKey();
        
        // Show success message
        toast.success("Logged out successfully", {
            description: "You have been logged out."
        });
        
        // Reload the page immediately to show API key setup
        window.location.reload();
    };

    return (
        <div className="border-b border-border bg-card">
            <div className="px-4 lg:px-6 py-3 lg:py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 lg:space-x-4">
                        {/* Editable agent name */}
                        <div className="flex items-center space-x-2">
                            <div
                                ref={editableRef}
                                contentEditable
                                suppressContentEditableWarning={true}
                                onInput={(e) => handleAgentNameChange(e.currentTarget.textContent)}
                                className="text-lg lg:text-xl font-semibold text-foreground bg-transparent border-none outline-none focus:ring-2 focus:ring-primary/20 rounded px-2 py-1 min-w-[150px] lg:min-w-[200px]"
                            />
                            <button
                                onClick={handleCopy}
                                title="Copy Assistant ID"
                                className="p-1 hover:bg-muted rounded transition-colors"
                            >
                                <Copy className="h-4 w-4 text-muted-foreground" />
                            </button>
                        </div>
                    </div>

                    {/* Theme Customizer and Logout */}
                    <div className="flex items-center space-x-2">
                        <ThemeCustomizer />
                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            title="Logout"
                            className="p-2 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoggingOut ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <LogOut className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
}

export default HeaderComponent;
