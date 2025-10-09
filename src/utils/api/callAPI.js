import {  apiToken, callDetailWithId, callStatsUrl, getOutbondCallURL } from "../config";

// start outbound call
export const getOutbondCall = async (data) => {
  try {
    const response = await fetch(getOutbondCallURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiToken
      }, body: JSON.stringify(data)
    });
    const res = await response.json();
    if (!response.ok){
      throw new Error(res.message || 'Network response was not ok')
    }

    return res;
  } catch(e) {
    throw new Error(e.message || 'Failed')
  }
}

