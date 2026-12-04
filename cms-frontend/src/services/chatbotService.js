import api from './axiosConfig';

export const sendChatbotQuery = async ({ message, history, language }) => {
  try {
    const response = await api.post(
      '/api/chatbot/query',
      {
        message,
        history,
        language: language || 'en',
      },
      { timeout: 90000 }
    );
    return response.data;
  } catch (error) {
    console.error('Chatbot API error:', error);
    throw error;
  }
};

export const getChatbotStatus = async () => {
  try {
    const response = await api.get('/api/chatbot/status');
    return response.data;
  } catch (error) {
    console.error('Chatbot status error:', error);
    return { status: 'OFFLINE', apiKeyConfigured: false };
  }
};
