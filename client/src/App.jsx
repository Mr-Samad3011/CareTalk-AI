import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Heart,
  Home,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  Award,
  Lightbulb,
  RotateCcw,
  AlertCircle,
  Check,
} from "lucide-react";

import {
   Mail,
  MapPin,
  ExternalLink,
  Phone,
} from "lucide-react";
import {
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import ChatInterface from "./components/ChatInterface";
import { getSessionFeedback } from "./services/chatService";
const objectives = [
  {
    icon: MessageCircle,
    title: "Effective Communication",
    description: "Practise calm, clear and respectful conversations.",
  },
  {
    icon: Heart,
    title: "Empathy & Understanding",
    description: "Understand Margaret's feelings and concerns.",
  },
  {
    icon: ShieldCheck,
    title: "Consent & Dignity",
    description: "Respect personal choices and individual boundaries.",
  },
  {
    icon: Brain,
    title: "Memory Awareness",
    description: "Adapt your communication to mild memory loss.",
  },
];

const learningTopics = [
  {
    icon: Heart,
    title: "Show Empathy",
    description:
      "Acknowledge the person's feelings instead of dismissing their concerns.",
    example:
      "I understand that you are feeling uncomfortable. Would you like to tell me more?",
  },
  {
    icon: MessageCircle,
    title: "Practise Active Listening",
    description:
      "Give the person enough time to speak. Ask simple questions and avoid interrupting.",
    example:
      "Could you tell me what is worrying you about having a shower today?",
  },
  {
    icon: ShieldCheck,
    title: "Respect Consent",
    description:
      "Always ask permission. Remember that a person has the right to refuse personal care.",
    example:
      "Would it be okay if I helped you get ready, or would you prefer some time?",
  },
  {
    icon: Sparkles,
    title: "Offer Choices",
    description:
      "Provide alternatives instead of demanding that someone follows one option.",
    example:
      "Would you prefer a shower later, or would you feel more comfortable with a warm washcloth?",
  },
  {
    icon: Brain,
    title: "Support Memory Needs",
    description:
      "Use short sentences, gentle reminders and clear explanations without making the person feel embarrassed.",
    example:
      "That's alright, Margaret. Let me explain it again slowly.",
  },
  {
    icon: UserRound,
    title: "Protect Dignity",
    description:
      "Maintain privacy, respect personal boundaries and involve the person in decisions.",
    example:
      "Your comfort is important. We can take things at your pace.",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionFeedback, setSessionFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [sessionKey, setSessionKey] = useState(0);

  const navigation = [
    { name: "Overview", icon: Home },
    { name: "Simulation", icon: MessageCircle },
    { name: "My Feedback", icon: Activity },
    { name: "Learning Guide", icon: BookOpen },
  ];

  const handleNavigation = (name) => {
    setActivePage(name);
    setSidebarOpen(false);
  };

  // Analyse the student's conversation when the simulation ends.
 
const handleEndSession = async (messages) => {
  if (feedbackLoading) return;

  const studentMessages = messages.filter(
    (message) => message.role === "user"
  );

  if (studentMessages.length === 0) {
    setFeedbackError(
      "Please have a conversation with Margaret before ending the simulation."
    );
    return;
  }

  setFeedbackLoading(true);
  setFeedbackError("");

  try {
    const response = await getSessionFeedback(messages);

    if (!response.success || !response.feedback) {
      throw new Error("Gemini could not generate session feedback.");
    }

    setSessionFeedback({
      ...response.feedback,
      date: new Date().toLocaleString(),
      totalMessages: studentMessages.length,
    });

    setActivePage("My Feedback");
    setSidebarOpen(false);
  } catch (error) {
    console.error("Session Feedback Error:", error);

    setFeedbackError(
      error.message ||
        "Unable to generate feedback. Please try again."
    );
  } finally {
    setFeedbackLoading(false);
  }
};


const startNewSession = () => {
  // Clear previous session feedback
  setSessionFeedback(null);
  setFeedbackError("");
  setFeedbackLoading(false);

  // Create a fresh simulation instance
  setSessionKey((previousKey) => previousKey + 1);

  // Open simulation page
  setActivePage("Simulation");
  setSidebarOpen(false);
};

  const renderOverview = () => (
    <>
      <section className="mb-9">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="bg-[#E4F2ED] text-[#176B62] text-xs font-semibold px-3 py-1.5 rounded-full">
            <Sparkles size={13} className="inline mr-1" />
            AI-Powered Training
          </span>

          <span className="text-xs text-gray-400">
            Communication practice
          </span>
        </div>

        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
          Welcome to CareTalk AI
        </h2>

        <p className="text-gray-500 mt-3 max-w-2xl leading-relaxed">
          Learn how to communicate with empathy, patience and respect
          through a realistic conversation with Margaret.
        </p>
      </section>

      {/* Margaret profile */}
      <section className="bg-white rounded-3xl border border-gray-200 overflow-hidden mb-8">
        <div className="grid md:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-[300px] bg-[#DCE9E3]">
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900"
              alt="Portrait representing Margaret"
              className="absolute inset-0 w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

            <div className="absolute bottom-6 left-6 text-white">
              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs">
                Your virtual resident
              </span>

              <h3 className="text-3xl font-bold mt-3">
                Margaret Wilson
              </h3>

              <p className="text-sm text-white/80">
                82 years old
              </p>
            </div>
          </div>

          <div className="p-6 md:p-9 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-[#176B62] mb-5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Character Profile
              </span>
            </div>

            <h3 className="text-2xl font-bold mb-3">
              Meet Margaret
            </h3>

            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Margaret is an 82-year-old resident who experiences
              mild memory loss. Today, she is reluctant to have a
              shower and may feel uncomfortable or anxious about it.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-7">
              <div className="bg-[#F5F7F6] rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">
                  Personality
                </p>
                <p className="text-sm font-semibold">
                  Gentle & cautious
                </p>
              </div>

              <div className="bg-[#F5F7F6] rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">
                  Memory
                </p>
                <p className="text-sm font-semibold">
                  Mild memory loss
                </p>
              </div>
            </div>

            <button
              onClick={startNewSession}
              className="bg-[#176B62] hover:bg-[#12574F] text-white rounded-xl px-6 py-3.5 flex items-center justify-center gap-3 font-semibold text-sm transition"
            >
              Start Conversation
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Learning objectives */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-xl font-bold">
              Learning Objectives
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Skills you will practise in this session.
            </p>
          </div>

          <span className="text-xs text-gray-400">
            04 objectives
          </span>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {objectives.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-[#A6C9BE] transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#E8F3F0] flex items-center justify-center mb-4">
                <Icon size={21} className="text-[#176B62]" />
              </div>

              <h4 className="font-semibold text-sm mb-2">
                {title}
              </h4>

              <p className="text-xs text-gray-500 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Instructions */}
      <section className="bg-[#EAF2EE] rounded-2xl p-5 md:p-6">
        <div className="flex gap-3">
          <CheckCircle2 className="text-[#176B62] shrink-0" />

          <div>
            <h4 className="font-semibold text-sm mb-2">
              Before you begin
            </h4>

            <p className="text-sm text-gray-600 leading-relaxed">
              Speak naturally, listen carefully and give Margaret
              time to express herself. Remember that she has the
              right to refuse a shower. Your goal is to understand
              her, not to force an outcome.
            </p>
          </div>
        </div>
      </section>
    </>
  );

  
const renderFeedback = () => {
  if (feedbackLoading) {
    return (
      <section className="bg-white rounded-3xl border border-gray-200 p-10 text-center max-w-2xl mx-auto mt-12">
        <div className="w-82 h-82 bg-[#E8F3F0] rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Activity size={30} className="text-[#176B62] animate-pulse" />
        </div>

        <h2 className="text-2xl font-bold mb-3">
          Analysing Your Conversation
        </h2>

        <p className="text-gray-500 text-sm leading-relaxed">
          Gemini is reviewing your communication with Margaret.
          Please wait while your personalised feedback is generated.
        </p>

        <div className="w-8 h-8 border-4 border-[#DCEAE5] border-t-[#176B62] rounded-full animate-spin mx-auto mt-6" />
      </section>
    );
  }

  if (!sessionFeedback) {
    return (
      <section className="bg-white rounded-3xl border border-gray-200 p-8 text-center max-w-2xl mx-auto mt-12">
        <div className="w-16 h-16 bg-[#E8F3F0] rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Activity size={30} className="text-[#176B62]" />
        </div>

        <h2 className="text-2xl font-bold mb-3">
          No Feedback Available Yet
        </h2>

        <p className="text-gray-500 text-sm leading-relaxed mb-6">
          Complete a conversation with Margaret to receive
          AI-generated communication feedback.
        </p>

        <button
          onClick={startNewSession}
          className="bg-[#176B62] hover:bg-[#12574F] text-white px-6 py-3 rounded-xl inline-flex items-center gap-2 text-sm font-semibold"
        >
          Start Simulation
          <ArrowRight size={17} />
        </button>
      </section>
    );
  }

  const skills = sessionFeedback.skills || [];

  const observedCount = skills.filter(
    (item) => item.observed
  ).length;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <section className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="bg-[#E4F2ED] text-[#176B62] text-xs font-semibold px-3 py-1.5 rounded-full">
            <Award size={13} className="inline mr-1" />
            AI Session Review
          </span>

          <span className="text-xs text-gray-400">
            {sessionFeedback.date}
          </span>
        </div>

        <h2 className="text-3xl font-bold">
          Your Communication Feedback
        </h2>

        <p className="text-gray-500 mt-2 text-sm">
          Gemini has reviewed your conversation with Margaret.
        </p>
      </section>

      {/* Summary statistics */}
      <section className="grid sm:grid-cols-3 gap-4 mb-7">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-2">
            Student messages
          </p>

          <p className="text-3xl font-bold text-[#176B62]">
            {sessionFeedback.totalMessages}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-2">
            Skills demonstrated
          </p>

          <p className="text-3xl font-bold text-[#176B62]">
            {observedCount}/5
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-2">
            Review status
          </p>

          <p className="text-lg font-bold">
            {observedCount === 5
              ? "All skills observed"
              : "Continue practising"}
          </p>
        </div>
      </section>

      {/* Overall summary */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-7">
        <div className="flex items-center gap-2 mb-3">
          <Brain size={20} className="text-[#176B62]" />

          <h3 className="font-bold text-lg">
            Overall Assessment
          </h3>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          {sessionFeedback.overallSummary}
        </p>
      </section>

      {/* Communication skills */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-7">
        <h3 className="font-bold text-lg mb-5">
          Communication Skills
        </h3>

        <div className="space-y-6">
          {skills.map((item) => (
            <div
              key={item.key}
              className="border-b border-gray-100 last:border-0 pb-5 last:pb-0"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.observed
                      ? "bg-[#E8F3F0] text-[#176B62]"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  {item.observed ? (
                    <Check size={20} />
                  ) : (
                    <Lightbulb size={20} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-semibold text-sm">
                      {item.title}
                    </h4>

                    <span
                      className={`text-xs font-semibold ${
                        item.observed
                          ? "text-[#176B62]"
                          : "text-amber-600"
                      }`}
                    >
                      {item.observed
                        ? "Observed"
                        : "Needs practice"}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    {item.reason}
                  </p>

                  {item.evidence && (
                    <div className="bg-[#F5F7F6] border-l-4 border-[#176B62] rounded-r-lg p-3 mt-3">
                      <p className="text-xs font-semibold text-[#176B62] mb-1">
                        Conversation evidence
                      </p>

                      <p className="text-sm text-gray-600 italic">
                        "{item.evidence}"
                      </p>
                    </div>
                  )}

                  {item.suggestion && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">
                        Improvement suggestion
                      </p>

                      <p className="text-sm text-gray-500 leading-relaxed">
                        {item.suggestion}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Strengths */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-7">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 size={20} className="text-[#176B62]" />

          <h3 className="font-bold text-lg">
            Your Strengths
          </h3>
        </div>

        {sessionFeedback.strengths?.length > 0 ? (
          <ul className="space-y-3">
            {sessionFeedback.strengths.map((strength, index) => (
              <li key={index} className="flex gap-3 text-sm text-gray-600">
                <Check size={17} className="text-[#176B62] shrink-0 mt-0.5" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">
            No specific strengths were identified in this session.
          </p>
        )}
      </section>

      {/* Improvements */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-7">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={20} className="text-amber-600" />

          <h3 className="font-bold text-lg">
            Areas to Improve
          </h3>
        </div>

        {sessionFeedback.improvements?.length > 0 ? (
          <ul className="space-y-3">
            {sessionFeedback.improvements.map((improvement, index) => (
              <li key={index} className="flex gap-3 text-sm text-gray-600">
                <ArrowRight size={17} className="text-amber-600 shrink-0 mt-0.5" />
                <span>{improvement}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">
            No additional improvements were suggested.
          </p>
        )}
      </section>

      {/* Important reminder */}
      <section className="bg-[#EAF2EE] rounded-2xl p-5 mb-7">
        <div className="flex gap-3">
          <ShieldCheck className="text-[#176B62] shrink-0" />

          <div>
            <h3 className="font-semibold text-sm mb-2">
              Remember: Consent Comes First
            </h3>

            <p className="text-sm text-gray-600 leading-relaxed">
              {sessionFeedback.importantReminder ||
                "Respect Margaret's choices, privacy, comfort and right to refuse personal care."}
            </p>
          </div>
        </div>
      </section>

      {/* Assessment limitation */}
      <p className="text-xs text-gray-400 leading-relaxed mb-7">
        Note: This feedback is generated by an AI model for
        educational practice. It is not a validated or professional
        assessment of care competencies. AI-generated feedback may
        contain inaccuracies. Trainer review is recommended.
      </p>

      <button
        onClick={startNewSession}
        className="bg-[#176B62] hover:bg-[#12574F] text-white px-6 py-3.5 rounded-xl inline-flex items-center gap-2 text-sm font-semibold transition"
      >
        <RotateCcw size={17} />
        Start New Simulation
      </button>
    </div>
  );
};

  const renderLearningGuide = () => (
    <div className="max-w-5xl mx-auto">
      <section className="mb-8">
        <span className="bg-[#E4F2ED] text-[#176B62] text-xs font-semibold px-3 py-1.5 rounded-full">
          <BookOpen size={13} className="inline mr-1" />
          Learning Resources
        </span>

        <h2 className="text-3xl font-bold mt-4">
          Person-Centred Care Guide
        </h2>

        <p className="text-gray-500 mt-3 max-w-2xl text-sm leading-relaxed">
          Use these principles to build trust, support independence
          and communicate respectfully with older people.
        </p>
      </section>

      <section className="grid sm:grid-cols-2 gap-5">
        {learningTopics.map(({ icon: Icon, title, description, example }) => (
          <article
            key={title}
            className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-[#A6C9BE] transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E8F3F0] flex items-center justify-center mb-4">
              <Icon size={21} className="text-[#176B62]" />
            </div>

            <h3 className="font-bold text-base mb-2">
              {title}
            </h3>

            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              {description}
            </p>

            <div className="bg-[#F5F7F6] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#176B62] mb-2">
                Example phrase
              </p>

              <p className="text-sm text-gray-700 italic leading-relaxed">
                "{example}"
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-7 bg-[#EAF2EE] rounded-2xl p-6">
        <div className="flex gap-3">
          <ShieldCheck className="text-[#176B62] shrink-0" />

          <div>
            <h3 className="font-bold text-sm mb-2">
              Remember: Consent comes first
            </h3>

            <p className="text-sm text-gray-600 leading-relaxed">
              Margaret has the right to make decisions about her
              personal care. The aim is not to complete a shower
              at any cost. The aim is to understand her needs,
              maintain dignity and respect her choices.
            </p>
          </div>
        </div>
      </section>

      <button
        onClick={startNewSession}
        className="mt-7 bg-[#176B62] hover:bg-[#12574F] text-white px-6 py-3 rounded-xl inline-flex items-center gap-2 text-sm font-semibold transition"
      >
        Practise with Margaret
        <ArrowRight size={17} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#263A40]">
      {/* Mobile header */}
      <header className="lg:hidden flex items-center justify-between bg-white px-5 py-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-[#176B62]">
          CareTalk<span className="text-gray-800"> AI</span>
        </h1>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-200 p-6 flex flex-col transition-transform duration-300 ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="hidden lg:block mb-12">
            <h1 className="text-2xl font-bold text-[#176B62]">
              CareTalk<span className="text-gray-800"> AI</span>
            </h1>

            <p className="text-xs text-gray-500 mt-1">
              Communication Skills Simulator
            </p>
          </div>

          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Workspace
            </p>
          </div>

          <nav className="space-y-2">
            {navigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => handleNavigation(name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activePage === name
                    ? "bg-[#E8F3F0] text-[#176B62]"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <Icon size={19} />
                {name}
              </button>
            ))}
          </nav>

          <div className="mt-auto bg-[#F0F6F3] rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={18} className="text-[#176B62]" />
              <span className="text-sm font-semibold">
                Safe Learning
              </span>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              A fictional training environment. No real resident data is used.
            </p>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
          {/* Top bar */}
          <div className="hidden lg:flex items-center justify-between mb-10">
            <p className="text-sm text-gray-500">
              Training workspace / {activePage}
            </p>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#E8F3F0] rounded-full flex items-center justify-center">
                <UserRound size={20} className="text-[#176B62]" />
              </div>

              <div>
                <p className="text-sm font-semibold">Student</p>
                <p className="text-xs text-gray-500">Care trainee</p>
              </div>
            </div>
          </div>

          {/* Page content */}
          {activePage === "Overview" && renderOverview()}

         
{activePage === "Simulation" && (
  <>
    {feedbackLoading && (
      <div className="bg-[#EAF2EE] border border-[#C8DED4] rounded-xl p-4 mb-5 flex items-center gap-3">
        <div className="w-5 h-5 border-2 border-[#176B62] border-t-transparent rounded-full animate-spin" />

        <p className="text-sm text-[#176B62] font-medium">
          Generating your Gemini feedback. Please wait...
        </p>
      </div>
    )}

    {feedbackError && (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex gap-3">
        <AlertCircle className="text-amber-600 shrink-0" />

        <div>
          <p className="text-sm font-semibold text-amber-800">
            Feedback could not be generated
          </p>

          <p className="text-sm text-amber-700 mt-1">
            {feedbackError}
          </p>

          <p className="text-xs text-amber-700 mt-2">
            Your conversation is still available. You can try ending
            the simulation again.
          </p>
        </div>
      </div>
    )}

<ChatInterface
  key={sessionKey}
  onBack={() => handleNavigation("Overview")}
  onEndSession={handleEndSession}
/>
  </>
)}


          {activePage === "My Feedback" && renderFeedback()}

          {activePage === "Learning Guide" && renderLearningGuide()}

          {/* Footer */}
         
{/* Developer Footer */}
<footer className="mt-16 border-t border-gray-200 bg-white rounded-2xl overflow-hidden">

  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 p-7 md:p-10">

    {/* About */}
    <div>
      <h2 className="text-2xl font-bold text-[#176B62]">
        CareTalk <span className="text-gray-800">AI</span>
      </h2>

      <p className="text-sm text-gray-500 mt-3 leading-relaxed">
        An AI-powered educational simulation designed to
        practise empathy, communication, consent and
        person-centred care.
      </p>

      <a
        href="https://portfoliosamad1130.netlify.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-[#176B62] hover:underline"
      >
        Developed by Abdus Samad
        <ExternalLink size={15} />
      </a>
    </div>

    {/* Contact */}
    <div>
      <h3 className="font-bold text-gray-800 mb-4">
        Contact Information
      </h3>

      <div className="space-y-4 text-sm text-gray-500">

        <div className="flex items-center gap-3">
          <MapPin size={18} className="text-[#176B62]" />
          <span>Prayagraj Uttar Pradesh, India</span>
        </div>

        <a
          href="mailto:abdussamad.7562@gmail.com"
          className="flex items-center gap-3 hover:text-[#176B62] transition"
        >
          <Mail size={18} className="text-[#176B62]" />
          <span>abdussamad.7562@gmail.com</span>
        </a>

        <a
          href="https://wa.me/919519770595"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 hover:text-[#176B62] transition"
        >
          <Phone size={18} className="text-[#176B62]" />
          <span>+91 95197 70595</span>
        </a>

      </div>
    </div>

    {/* Social Links */}
    <div>
      <h3 className="font-bold text-gray-800 mb-4">
        Let's Connect
      </h3>

      <p className="text-sm text-gray-500 mb-5">
        Follow me on social media and explore my work.
      </p>

      <div className="flex flex-wrap gap-3">

        <a
          href="https://github.com/Mr-Samad3011"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          title="GitHub"
          className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-[#176B62] hover:text-white flex items-center justify-center transition"
        >
          <FaGithub size={19} />
        </a>

        <a
          href="https://www.linkedin.com/in/abdus-samad-7a6864304"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-[#176B62] hover:text-white flex items-center justify-center transition"
        >
          <FaLinkedin size={19} />
        </a>

        <a
          href="https://www.instagram.com/mr__samad1130/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          title="Instagram"
          className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-[#176B62] hover:text-white flex items-center justify-center transition"
        >
          <FaInstagram size={19} />
        </a>

        <a
          href="https://x.com/AbdusSamad75624"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X Twitter"
          title="X (Twitter)"
          className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-[#176B62] hover:text-white flex items-center justify-center transition"
        >
          <FaXTwitter size={19} />
        </a>

        <a
          href="https://wa.me/919519770595"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          title="WhatsApp"
          className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-[#176B62] hover:text-white flex items-center justify-center transition"
        >
          <MessageCircle size={19} />
        </a>

      </div>

      <a
        href="https://portfoliosamad1130.netlify.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 mt-5 text-sm text-[#176B62] font-semibold hover:underline"
      >
        Visit My Portfolio
        <ExternalLink size={15} />
      </a>
    </div>

  </div>

  {/* Copyright */}
  <div className="border-t border-gray-100 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">

    <p className="text-xs text-gray-400 text-center">
      © {new Date().getFullYear()} Abdus Samad. All Rights Reserved.
    </p>

    <p className="text-xs text-gray-400 text-center">
      CareTalk AI · Educational Simulation · Fictional Characters Only
    </p>

  </div>

</footer>

        </main>
      </div>
    </div>
  );
}

export default App;
