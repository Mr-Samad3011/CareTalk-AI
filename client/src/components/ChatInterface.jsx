/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useRef, useEffect } from "react";
import {
  Send,
  User,
  Volume2,
  VolumeX,
  PauseCircle,
  ArrowLeft,
  Mic,
  MicOff,
  CheckCircle2,
} from "lucide-react";

import { sendMessage } from "../services/chatService";

export default function ChatInterface({ onBack, onEndSession }) {
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Oh, hello dear. I'm Margaret. It's nice to meet you.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [voiceError, setVoiceError] = useState("");
  const [ending, setEnding] = useState(false);

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  // Automatically scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Stop microphone and speech when component unmounts
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop voice features when simulation is paused
  useEffect(() => {
    if (paused) {
      recognitionRef.current?.stop();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      setListening(false);
    }
  }, [paused]);

  // Margaret's voice
 
// Margaret's voice
const speakMessage = async (text) => {
  if (!("speechSynthesis" in window)) {
    setVoiceError("Speech is not supported in this browser.");
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  try {
    // Wait for browser voices to load
    let voices = synth.getVoices();

    if (voices.length === 0) {
      voices = await new Promise((resolve) => {
        const timer = window.setTimeout(() => {
          resolve(synth.getVoices());
        }, 1500);

        synth.addEventListener(
          "voiceschanged",
          () => {
            window.clearTimeout(timer);
            resolve(synth.getVoices());
          },
          { once: true }
        );
      });
    }

    // Female-sounding voice name patterns
    const femalePattern =
      /female|woman|zira|heera|samantha|karen|susan|hazel|aria|jenny|sonia|libby|natasha|veena|priya/i;

    // First preference: Indian English female voice
    const indianFemale = voices.find(
      (voice) =>
        voice.lang.toLowerCase() === "en-in" &&
        femalePattern.test(voice.name)
    );

    // Second preference: Any English female voice
    const englishFemale = voices.find(
      (voice) =>
        voice.lang.toLowerCase().startsWith("en") &&
        femalePattern.test(voice.name)
    );

    const selectedVoice = indianFemale || englishFemale;

    const utterance = new SpeechSynthesisUtterance(text);

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = "en-IN";
      console.warn(
        "No identifiable female English voice found.",
        voices.map((voice) => ({
          name: voice.name,
          lang: voice.lang,
        }))
      );
    }

    utterance.rate = 0.88;
    utterance.pitch = 1.15;
    utterance.volume = 1;

    synth.speak(utterance);

  } catch (error) {
    console.error("Voice error:", error);
    setVoiceError("Unable to play Margaret's voice.");
  }
};


  // Stop Margaret's voice
  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Send message to Gemini backend
  const submitMessage = async (messageText) => {
    const studentMessage = messageText.trim();

    if (!studentMessage || loading || paused) return;

    setVoiceError("");

    const history = messages.map((item) => ({
      role: item.role,
      text: item.text,
    }));

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: studentMessage,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const data = await sendMessage(studentMessage, history);

      const reply =
        data.reply ||
        "I'm sorry, dear. Could you say that again?";

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: reply,
        },
      ]);

      if (data.paused) {
        setPaused(true);
      } else if (autoVoice) {
        speakMessage(reply);
      }
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "I'm sorry, dear. I'm having a little trouble. Could we try again?",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Text input submission
  const handleSend = async (e) => {
    e.preventDefault();
    await submitMessage(input);
  };

  // Start microphone speech recognition
  const startListening = () => {
    stopSpeaking();
    setVoiceError("");


    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Speech recognition is not supported. Please use Chrome or Edge, or type your message."
      );
      return;
    }

    if (loading || paused) return;

    recognitionRef.current?.stop();

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript.trim();

      if (transcript) {
        setInput(transcript);
        await submitMessage(transcript);
      }
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission denied. Please allow microphone access."
        );
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Please try again.");
      } else if (event.error !== "aborted") {
        setVoiceError(
          "Microphone error. You can type your message instead."
        );
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
// Stop Margaret's voice before starting microphone
stopSpeaking();
    try {
      recognition.start();
    } catch (error) {
      console.error("Microphone error:", error);
      setListening(false);
      setVoiceError("Could not start microphone. Please try again.");
    }
  };

  // Stop microphone
  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  // End simulation and send conversation for feedback
  const handleEndSession = async () => {
  if (loading || ending) return;

  const shouldEnd = window.confirm(
    "Are you sure you want to end this simulation and view your feedback?"
  );

  if (!shouldEnd) return;

  setEnding(true);

  stopListening();
  stopSpeaking();

  try {
    if (typeof onEndSession === "function") {
      await onEndSession(messages);
    }
  } catch (error) {
    console.error("End Session Error:", error);
    setVoiceError(
      "Unable to generate feedback. Please try again."
    );
  } finally {
    setEnding(false);
  }
};

  return (
    <div className="max-w-5xl mx-auto">

      {/* Navigation buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

        <button
          onClick={() => {
            stopListening();
            stopSpeaking();
            onBack();
          }}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#176B62]"
        >
          <ArrowLeft size={17} />
          Back to overview
        </button>

        <button
  onClick={handleEndSession}
  disabled={loading || ending}
  className="flex items-center gap-2 bg-[#176B62] hover:bg-[#12574F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50"
>
  <CheckCircle2 size={17} />
  {ending ? "Generating Feedback..." : "End Simulation"}
</button>

      </div>

      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">

        {/* Header */}
        <div className="flex items-center gap-3 p-5 border-b bg-[#F8FAF9]">

          <div className="w-12 h-12 rounded-full bg-[#E8F3F0] flex items-center justify-center text-[#176B62] font-bold">
            Z
          </div>

          <div>
            <h2 className="font-semibold text-gray-800">
              Margaret Wilson
            </h2>

            <p className="text-xs text-green-600">
              82 years old · AI Simulation
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">

            {/* Automatic voice toggle */}
            <button
              onClick={() => {
                setAutoVoice((prev) => {
                  if (prev) stopSpeaking();
                  return !prev;
                });
              }}
              disabled={paused}
              title={
                autoVoice
                  ? "Turn automatic voice off"
                  : "Turn automatic voice on"
              }
              className={`p-2 rounded-lg transition disabled:opacity-40 ${
                autoVoice
                  ? "bg-[#E8F3F0] text-[#176B62]"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {autoVoice ? (
                <Volume2 size={19} />
              ) : (
                <VolumeX size={19} />
              )}
            </button>

            <span
              className={`hidden sm:inline text-xs px-3 py-1.5 rounded-full ${
                paused
                  ? "bg-amber-50 text-amber-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {paused ? "Paused" : "Conversation Active"}
            </span>

          </div>
        </div>

        {/* Conversation */}
        <div className="h-[480px] overflow-y-auto p-5 md:p-7 space-y-5">

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              {message.role === "model" && (
                <div className="w-9 h-9 rounded-full bg-[#E8F3F0] flex items-center justify-center text-[#176B62] font-semibold shrink-0">
                  Z
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-sm leading-6 ${
                  message.role === "user"
                    ? "bg-[#176B62] text-white rounded-br-sm"
                    : "bg-[#F1F5F3] text-gray-700 rounded-bl-sm"
                }`}
              >
                <p>{message.text}</p>

                {message.role === "model" && (
                  <button
                    onClick={() => speakMessage(message.text)}
                    disabled={paused}
                    className="mt-3 text-gray-500 hover:text-[#176B62] disabled:opacity-40"
                    title="Listen to Margaret"
                  >
                    <Volume2 size={17} />
                  </button>
                )}

              </div>

              {message.role === "user" && (
                <div className="w-9 h-9 rounded-full bg-[#176B62] text-white flex items-center justify-center shrink-0">
                  <User size={17} />
                </div>
              )}

            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-400 animate-pulse">
              <span className="w-2 h-2 bg-[#176B62] rounded-full" />
              Margaret is thinking...
            </div>
          )}

          {/* Microphone status */}
          {listening && (
            <div className="text-center text-sm text-[#176B62] animate-pulse">
              <Mic size={16} className="inline mr-2" />
              Listening... Speak now.
            </div>
          )}

          {/* Safety pause message */}
          {paused && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
              <PauseCircle className="inline mr-2" size={19} />

              Simulation paused. Please take a moment and speak
              with your trainer before continuing.
            </div>
          )}

          <div ref={bottomRef} />

        </div>

        {/* Error messages */}
        {voiceError && (
          <div className="px-4 pb-2">
            <p className="text-xs text-red-600 bg-red-50 rounded-lg p-3">
              {voiceError}
            </p>
          </div>
        )}

        {/* Message input */}
        <form
          onSubmit={handleSend}
          className="p-4 border-t flex gap-2 sm:gap-3 bg-white"
        >

          {/* Microphone button */}
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            disabled={loading || paused}
            title={
              listening
                ? "Stop listening"
                : "Speak to Margaret"
            }
            className={`px-3 sm:px-4 rounded-xl transition disabled:opacity-50 ${
              listening
                ? "bg-red-100 text-red-600"
                : "bg-[#E8F3F0] text-[#176B62] hover:bg-[#D5EAE2]"
            }`}
          >
            {listening ? (
              <MicOff size={19} />
            ) : (
              <Mic size={19} />
            )}
          </button>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading || paused}
            placeholder={
              paused
                ? "Simulation paused"
                : "Type or speak to Margaret..."
            }
            className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#176B62] disabled:bg-gray-100"
          />

          {/* Send button */}
          <button
            type="submit"
            disabled={!input.trim() || loading || paused}
            className="bg-[#176B62] hover:bg-[#12574F] text-white px-4 sm:px-5 rounded-xl disabled:opacity-50"
            title="Send message"
          >
            <Send size={19} />
          </button>

        </form>
      </div>

      <p className="text-xs text-gray-400 text-center mt-4">
        Educational simulation · Respect Margaret's choices and dignity.
      </p>

      <p className="text-xs text-gray-400 text-center mt-2">
        Microphone input and voice output depend on browser support and permissions.
      </p>

    </div>
  );
}
