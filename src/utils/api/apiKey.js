import { testApiKeyUrl } from '../config';

// Validate API key by making a test request to the server
export const validateApiKey = async (apiKey) => {
  try {
    const response = await fetch(testApiKeyUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      }
    });

    if (!response.ok) {
      // Handle 401 Unauthorized specifically
      if (response.status === 401) {
        throw new Error('401 Unauthorized: API key is invalid or expired');
      }
      throw new Error(`API key validation failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      isValid: true,
      data: data,
      message: 'API key is valid'
    };
  } catch (error) {
    return {
      isValid: false,
      error: error.message,
      message: 'API key validation failed'
    };
  }
};

// Validate current stored API key
export const validateCurrentApiKey = async () => {
  const apiKey = localStorage.getItem('x-api-key');
  if (!apiKey) {
    return {
      isValid: false,
      error: 'No API key found',
      message: 'Please set an API key first'
    };
  }
  
  return await validateApiKey(apiKey);
};

// Test API key and update validation status
export const testApiKey = async (apiKey) => {
  const result = await validateApiKey(apiKey);
  
  if (result.isValid) {
    // Store the validated API key
    localStorage.setItem('x-api-key', apiKey);
    localStorage.setItem('api-key-validated', 'true');
    localStorage.setItem('api-key-validated-at', new Date().toISOString());
  } else {
    // Remove validation status if key is invalid
    localStorage.removeItem('api-key-validated');
    localStorage.removeItem('api-key-validated-at');
  }
  
  return result;
};

// Check if API key needs re-validation (e.g., after 24 hours)
export const shouldRevalidateApiKey = () => {
  const validatedAt = localStorage.getItem('api-key-validated-at');
  if (!validatedAt) return true;
  
  const validationTime = new Date(validatedAt);
  const now = new Date();
  const hoursSinceValidation = (now - validationTime) / (1000 * 60 * 60);
  
  // Re-validate after 24 hours
  return hoursSinceValidation > 24;
};