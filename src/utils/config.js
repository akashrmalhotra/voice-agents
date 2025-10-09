export const baseBackendURL = "/api/";
export const apiToken = localStorage.getItem('x-api-key') || '';



// Assistants
export const getAllAssistantUrl = `${baseBackendURL}assistants`
export const assistantUrl = `${baseBackendURL}assistants`


// Phone number 
export const phoneNumberURL = `${baseBackendURL}phone-numbers`
export const phoneNumberByOrgIdURL = `${baseBackendURL}phone-numbers/organization/`;

// calls
export const getOutbondCallURL = `${baseBackendURL}calls/outbound`
export const callDetailWithId = `${baseBackendURL}calls/details?id=`
export const callStatsUrl = `${baseBackendURL}analytics/org-call-stats`;


// session api
export const sessionApiUrl = `${baseBackendURL}sessions`;

// chat api
export const chatApiUrl = `${baseBackendURL}chats`;
export const chatSessionURl = `${chatApiUrl}/session/`

// api key test
export const testApiKeyUrl = `${baseBackendURL}api-keys/test`;

