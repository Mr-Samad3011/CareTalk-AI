const express = require("express");
const router = express.Router();

const {
  getMargaretReply,
  getSessionFeedback,
} = require("../services/geminiService");

// Basic first-person distress check for this prototype.
// This is a pause safeguard, not a clinical assessment.
function detectStudentDistress(message) {
  const text = message.toLowerCase();

  const distressPatterns = [
    /\bi feel overwhelmed\b/,
    /\bi am panicking\b/,
    /\bi feel distressed\b/,
    /\bi can't continue\b/,
    /\bi cannot continue\b/,
    /\bi need help\b/,
    /\bi feel unsafe\b/,
  ];

  return distressPatterns.some((pattern) => pattern.test(text));
}

// Existing conversation endpoint
router.post("/message", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history.",
      });
    }

    // Pause the roleplay if the student explicitly expresses distress.
    if (detectStudentDistress(message)) {
      return res.json({
        success: true,
        paused: true,
        reply:
          "The simulation is paused. Please take a moment. " +
          "You do not have to continue right now. " +
          "Please speak with your trainer before resuming.",
      });
    }

    const safeHistory = history
      .filter(
        (item) =>
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string"
      )
      .slice(-20);

    const reply = await getMargaretReply(
      safeHistory,
      message.trim()
    );

    return res.json({
      success: true,
      paused: false,
      reply,
    });
  } catch (error) {
    console.error("Margaret chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to get Margaret's response. Please try again.",
    });
  }
});

// NEW: Gemini contextual feedback endpoint
router.post("/feedback", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Conversation messages are required.",
      });
    }

    // Limit the transcript size and accept only valid chat messages.
    const safeMessages = messages
      .filter(
        (item) =>
          item &&
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string" &&
          item.text.trim().length > 0
      )
      .slice(-40)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 2000),
      }));

    const studentMessages = safeMessages.filter(
      (item) => item.role === "user"
    );

    if (studentMessages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No student messages were found in this conversation.",
      });
    }

    const feedback = await getSessionFeedback(safeMessages);

    return res.json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error("Margaret feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate session feedback. Please try again.",
    });
  }
});

module.exports = router;