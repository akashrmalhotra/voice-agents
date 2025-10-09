import { apiToken, sessionApiUrl } from "../config";

// create session api  start
export const createSession = async (payload) => {
    try {
        const response = await fetch(sessionApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type' : 'application/json',
                'x-api-key': apiToken
            },
            body: JSON.stringify(payload)
        });
        const res = await response.json();
        if (!response.ok) {
            throw new Error(res.message || 'Failed to fetch the data');
        }
        return res;
    } catch(e) {
        throw new Error(e.message || "Something went wrong");
    }
}

// create session end
