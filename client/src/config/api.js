const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const API = {
  BASE_URL: API_BASE_URL,

  HEALTH: `${API_BASE_URL}/api/health`,

  CHAT: `${API_BASE_URL}/api/chat`,

  CHAT_MESSAGE: `${API_BASE_URL}/api/chat/message`,
  CHAT_FEEDBACK: `${API_BASE_URL}/api/chat/feedback`,
};

export default API;