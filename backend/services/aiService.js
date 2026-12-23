const axios = require('axios');

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Helper to call AI service with timeout
const callAI = async (endpoint, data = {}, isFormData = false) => {
  try {
    const config = {
      timeout: 30000,
      headers: isFormData && typeof data.getHeaders === 'function'
        ? data.getHeaders()
        : isFormData
          ? { 'Content-Type': 'multipart/form-data' }
          : { 'Content-Type': 'application/json' }
    };

    const response = await axios.post(`${AI_URL}${endpoint}`, data, config);
    return response.data;
  } catch (error) {
    console.error(`AI Service Error (${endpoint}):`, error.message);
    throw new Error(`AI Service unavailable: ${error.message}`);
  }
};

module.exports = { callAI, AI_URL };