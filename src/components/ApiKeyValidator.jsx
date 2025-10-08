import { useState, useEffect } from 'react';
import { validateCurrentApiKey } from '../utils/api/apiKey';
import { removeApiKey } from '../utils/apiKeyManager';
import { toast } from 'sonner';

const ApiKeyValidator = ({ children }) => {
  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const validateApiKey = async () => {
      // Check if API key exists first
      const apiKey = localStorage.getItem('x-api-key');
      if (!apiKey) {
        setIsValid(false);
        setIsValidating(false);
        return;
      }

      try {
        const result = await validateCurrentApiKey();
        
        if (result.isValid) {
          setIsValid(true);
        } else {
          // API key is invalid, remove it and show error
          removeApiKey();
          toast.error("Invalid API Key", {
            description: "Your API key is invalid. Please enter a valid API key."
          });
          setIsValid(false);
        }
      } catch (error) {
        console.error('API key validation error:', error);
        removeApiKey();
        toast.error("API Key Validation Failed", {
          description: "Unable to validate your API key. Please enter a valid API key."
        });
        setIsValid(false);
      } finally {
        setIsValidating(false);
      }
    };

    validateApiKey();
  }, []);

  // Show loading state while validating
  if (isValidating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Validating API key...</p>
        </div>
      </div>
    );
  }

  // If API key is invalid, don't render children (will show API key setup)
  if (!isValid) {
    return null;
  }

  // If API key is valid, render the app
  return children;
};

export default ApiKeyValidator;
