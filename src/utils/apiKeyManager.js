// API Key Management Utilities

// Set API key in localStorage
export const setApiKey = (apiKey) => {
  localStorage.setItem('x-api-key', apiKey);
};

// Get API key from localStorage
export const getApiKey = () => {
  return localStorage.getItem('x-api-key') || '';
};

// Remove API key from localStorage
export const removeApiKey = () => {
  localStorage.removeItem('x-api-key');
};

// Check if API key exists
export const hasApiKey = () => {
  return !!getApiKey();
};

// Check if API key is validated
export const isApiKeyValidated = () => {
  return localStorage.getItem('api-key-validated') === 'true';
};

// Get API key validation timestamp
export const getApiKeyValidationTime = () => {
  return localStorage.getItem('api-key-validated-at');
};

// Create headers with x-api-key
export const createApiHeaders = (additionalHeaders = {}) => {
  return {
    'Content-Type': 'application/json',
    'x-api-key': getApiKey(),
    ...additionalHeaders
  };
};

// Validate API key format (basic validation)
export const isValidApiKey = (apiKey) => {
  return apiKey && typeof apiKey === 'string' && apiKey.length > 0;
};
