// start get all phone number


import { apiToken, phoneNumberByOrgIdURL, phoneNumberURL } from "../config"

export const getAllPhoneNumber = async () => {
    try {
        const response = await fetch(phoneNumberURL, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiToken
            },

        })
        const res = await response.json();
        if (!response.ok) {
            throw new Error(res.message || 'Network response was not ok')
        }

        return res;
    } catch (e) {
        throw new Error(e.message || 'Failed')
    }
}

// end get all phone number