export const baseBackendURL = "/api/";
export const apiToken = localStorage.getItem('x-api-key') || '';

// Organisation
export const addOrganisationUrl = `${baseBackendURL}organizations`
export const getAllOrganisationDataUrl = `${baseBackendURL}organizations`
export const deleteOrganisationDataUrl = `${baseBackendURL}organizations/`
export const getOrganisationUrl = `${baseBackendURL}organizations/`

// Assistants
export const getAllAssistantUrl = `${baseBackendURL}assistants`
export const assistantUrl = `${baseBackendURL}assistants`

// Users
export const getAllUser = `${baseBackendURL}user`
export const addUser = `${baseBackendURL}auth/register`
export const getUserProfile = `${baseBackendURL}user/profile`
export const editUserProfile = `${baseBackendURL}user/profile`
export const changePasswordURL = `${baseBackendURL}user/change-password`

// Phone number 
export const phoneNumberURL = `${baseBackendURL}phone-numbers`
export const phoneNumberByOrgIdURL = `${baseBackendURL}phone-numbers/organization/`;

// calls
export const getOutbondCallURL = `${baseBackendURL}calls/outbound`
export const callDetailWithId = `${baseBackendURL}calls/details?id=`
export const callStatsUrl = `${baseBackendURL}analytics/org-call-stats`;

// verify phone number 
export const sendOTPURL = `${baseBackendURL}phone-verification/send`;
export const verifyOTPURL = `${baseBackendURL}phone-verification/verify`;
export const isVerifiedURL = `${baseBackendURL}phone-verification/is-verified`;

// session api
export const sessionApiUrl = `${baseBackendURL}sessions`;

// chat api
export const chatApiUrl = `${baseBackendURL}chats`;
export const chatSessionURl = `${chatApiUrl}/session/`

// api key test
export const testApiKeyUrl = `${baseBackendURL}api-keys/test`;

