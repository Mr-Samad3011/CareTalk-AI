
import API from "../config/api";

// Send a message to Zara
export async function sendMessage(message, history = []) {
  try {
    const response = await fetch(API.CHAT_MESSAGE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        history,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to communicate with Zara."
      );
    }

    return data;
  } catch (error) {
    console.error("Chat API Error:", error);
    throw error;
  }
}

// Generate Gemini-based session feedback
export async function getSessionFeedback(messages = []) {
  try {
    const response = await fetch(API.CHAT_FEEDBACK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to generate session feedback."
      );
    }

    return data;
  } catch (error) {
    console.error("Feedback API Error:", error);
    throw error;
  }
}
