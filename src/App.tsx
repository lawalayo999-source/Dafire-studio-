/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, Send, Users, ArrowUp, Briefcase, Calendar, Check, Mail, 
  MessageSquare, Terminal, HelpCircle, Layers, ShieldCheck, ChevronRight
} from "lucide-react";
import { Message, MvpPlan } from "./types";
import MvpBlueprintCard from "./components/MvpBlueprintCard";
import LeadDashboard from "./components/LeadDashboard";

const SUGGESTIONS = [
  { label: "⚖️ Legal Document Summarizer", text: "I need an automated internal knowledge base for my legal firm that uses LLMs to summarize past case files for junior associates." },
  { label: "📦 Shopify Auto-Restocker", text: "An AI agent that inspects PDF supply lists, checks current Shopify stock levels, and drafts purchase orders automatically." },
  { label: "📰 Newsletter Daily Slack digest", text: "An AI system to parse subscribed industry newsletters and dispatch a beautifully summarized Slack card every morning." }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'inbox'>('studio');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg_init",
      role: "assistant",
      content: "Hello! I'm Lina, Senior AI Product Strategist at **Lawal AI System**. It is an absolute pleasure to meet you. Our studio specializes in sculpting ambitious concepts into high-performance AI-driven realities.\n\nTo begin drafting your blueprint roadmap, what kind of product or automation are you envisioning?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentMvpPlan, setCurrentMvpPlan] = useState<MvpPlan | null>(null);

  // Lead dispatch form
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Submit vision description or follow up answer
  const handleSubmitMessage = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    if (!textToSend) {
      setInput("");
    }

    const userMsg: Message = {
      id: "msg_" + Date.now(),
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Build full thread for generative model context
      const threadContext = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: threadContext })
      });

      if (!response.ok) {
        throw new Error("Our strategic oracle is temporarily updating its nodes. Please try again.");
      }

      const data = await response.json();
      
      const assistantMsg: Message = {
        id: "msg_lina_" + Date.now(),
        role: "assistant",
        content: data.reply || "I have noted that. Let's structure this beautifully.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mvpData: data.mvpPlan || null
      };

      if (data.mvpPlan) {
        setCurrentMvpPlan(data.mvpPlan);
        assistantMsg.isMvpPlan = true;
      }

      setMessages(prev => [...prev, assistantMsg]);

    } catch (err: any) {
      const errorMsg: Message = {
        id: "msg_err_" + Date.now(),
        role: "assistant",
        content: `Error: ${err.message || "An issue occurred. Let's restart the sequence."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Quick select dynamic presets
  const handleQuickPreset = (presetText: string) => {
    handleSubmitMessage(presetText);
  };

  // Lead Dispatch Form capture
  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadEmail) return;

    setLeadSubmitting(true);
    try {
      // Collect the user's initial idea description
      const firstUserMsg = messages.find(m => m.role === 'user');
      const sampleIdea = firstUserMsg ? firstUserMsg.content : "Consultation request regarding custom AI automation system.";

      const resp = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          idea: sampleIdea,
          mvpPlan: currentMvpPlan
        })
      });

      if (!resp.ok) throw new Error("Our database is resting. Please try booking again.");
      setLeadSubmitted(true);
    } catch (err: any) {
      alert(err.message || "Could not book your briefing. Contact rihlawalayo99.9@gmail.com directly.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#080808] text-[#D1D1D1] font-sans selection:bg-amber-200 selection:text-black">
      
      {/* Dynamic Header */}
      <nav className="h-20 border-b border-white/10 flex items-center justify-between px-6 sm:px-10 bg-[#0A0A0A]">
        <div className="flex items-center gap-3">
          {/* Diamond Rotating Logo */}
          <div className="w-6 h-6 bg-gradient-to-tr from-amber-200 to-stone-500 rounded-sm transform rotate-45 animate-[spin_5s_linear_infinite]" />
          <span className="text-md sm:text-lg font-light tracking-widest text-white uppercase font-serif">
            Lawal AI <span className="text-stone-550 italic">System</span>
          </span>
        </div>
        
        <div className="flex gap-4 sm:gap-8 text-xs tracking-widest uppercase font-mono font-semibold">
          <button 
            onClick={() => setActiveTab('studio')}
            className={`transition-colors uppercase pb-1 tracking-widest ${
              activeTab === 'studio' 
                ? "text-amber-200 border-b border-amber-200" 
                : "text-stone-500 hover:text-stone-300"
            }`}
          >
            Strategist Studio
          </button>
          
          <button 
            onClick={() => setActiveTab('inbox')}
            className={`transition-colors uppercase pb-1 relative flex items-center gap-1.5 ${
              activeTab === 'inbox' 
                ? "text-amber-200 border-b border-amber-200" 
                : "text-stone-500 hover:text-stone-300"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Consult Inbox</span>
          </button>
        </div>
      </nav>

      {/* Main Tab Switch Panel */}
      {activeTab === 'inbox' ? (
        <main className="flex-1 overflow-y-auto p-6 sm:p-10 max-w-7xl w-full mx-auto">
          <div className="mb-6">
            <h2 className="text-3xl font-serif text-white tracking-tight">Active Client Requests</h2>
            <p className="text-xs text-stone-500 uppercase tracking-widest font-mono mt-1">
              Internal Pipeline Admin Panel // Manage incoming custom software proposals
            </p>
          </div>
          <LeadDashboard />
        </main>
      ) : (
        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left panel: Conversation Box */}
          <div className="flex-1 flex flex-col border-r border-white/5 bg-[#080808]">
            {/* Suggestions / Prompt starters if chat list has only 1 message */}
            {messages.length === 1 && (
              <div className="p-4 sm:p-6 bg-stone-900/10 border-b border-white/5">
                <p className="text-[10px] text-stone-500 uppercase tracking-widest font-mono mb-2">
                  Select a preset concept blueprint to kick off your design sequence:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {SUGGESTIONS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickPreset(preset.text)}
                      className="text-left py-2.5 px-4 rounded-md bg-stone-900/40 border border-white/5 hover:border-amber-200/30 text-xs text-stone-300 hover:text-white transition-all text-ellipsis overflow-hidden whitespace-nowrap"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chats Feed scroll */}
            <div className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
              {messages.map((msg) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <div 
                    key={msg.id} 
                    className={`flex gap-4 ${isAssistant ? "" : "justify-end"}`}
                  >
                    {isAssistant && (
                      <div className="w-8 h-8 rounded-full bg-stone-900 border border-white/15 flex items-center justify-center flex-shrink-0 text-[11px] font-mono text-amber-200">
                        LS
                      </div>
                    )}

                    <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                      <div 
                        className={`text-sm leading-relaxed p-4 rounded-xl font-sans ${
                          isAssistant 
                            ? "bg-stone-900/40 border border-white/5 rounded-tl-none text-stone-200 font-sans" 
                            : "bg-amber-100 text-[#0c0c0c] font-medium rounded-tr-none"
                        }`}
                      >
                        {/* Text formatting helper for standard paragraphs / inline double asterisks bolding */}
                        <p className="whitespace-pre-line">
                          {msg.content}
                        </p>

                        {/* Inline spec link indicator */}
                        {msg.mvpData && (
                          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-amber-300 tracking-wider">
                              ⚙️ SPEC COMPLETED: {msg.mvpData.title}
                            </span>
                            <span className="text-[10px] text-stone-500 font-mono">
                              Timeline: {msg.mvpData.timelineWeeks}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className={`text-[10px] text-stone-600 font-mono ${!isAssistant ? "text-right" : ""}`}>
                        {msg.role === 'user' ? 'Founder' : 'Lina (AI Strategist)'} // {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Bot thinking indicator */}
              {loading && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-stone-900 border border-white/10 flex items-center justify-center flex-shrink-0 text-amber-200 font-mono text-xs animate-pulse">
                     LS
                  </div>
                  <div className="max-w-[75%] bg-stone-900/30 border border-white/5 py-3.5 px-5 rounded-xl rounded-tl-none flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-amber-200 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-amber-200 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-amber-200 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-xs font-mono text-stone-550 italic ml-1">Lina is drafting system architecture...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Dispatch Panel */}
            <div className="p-4 sm:p-6 bg-[#0A0A0A] border-t border-white/5">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSubmitMessage(); }}
                className="relative flex items-center"
              >
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  placeholder="Describe your vision, index systems, Shopify levels, etc..." 
                  className="w-full bg-[#0E0E0E] text-slate-100 placeholder-stone-600 border border-stone-850 rounded-full py-3.5 pl-6 pr-16 text-xs focus:outline-none focus:border-amber-250 transition-colors"
                />
                
                <button 
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="absolute right-2 bg-amber-200 hover:bg-white text-black h-9 w-9 rounded-full flex items-center justify-center transition-all disabled:opacity-40 disabled:hover:bg-amber-200"
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                </button>
              </form>
            </div>
          </div>

          {/* Right panel: Digital Architect Specifications & Action center */}
          <div className="w-full lg:w-[410px] bg-[#0A0A0A] p-6 sm:p-8 flex flex-col justify-between overflow-y-auto border-t lg:border-t-0 border-white/5">
            
            {/* Blueprint specification area */}
            <div className="mb-8">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-stone-500 uppercase mb-4">
                Strategic Roadmap
              </h2>

              {currentMvpPlan ? (
                <div className="space-y-4">
                  <MvpBlueprintCard 
                    plan={currentMvpPlan} 
                  />
                  <button
                    onClick={() => {
                      // Trigger consultation focus or auto-fill
                      const formContainer = document.getElementById("lead-capture-form");
                      formContainer?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full py-1.5 text-center text-xs font-mono text-amber-200 hover:text-white"
                  >
                    🚀 Lock spec into consulting record below //
                  </button>
                </div>
              ) : (
                <div className="bg-stone-900/30 border border-white/5 p-6 rounded-xl text-center space-y-4">
                  <Layers className="w-8 h-8 text-stone-600 mx-auto" />
                  <div>
                    <h3 className="text-stone-300 font-serif font-medium italic text-md">Specification Idle</h3>
                    <p className="text-[11px] text-stone-500 leading-relaxed mt-2.5">
                      Pitch your software vision or upload requirements in the strategist chat on the left.
                    </p>
                    <p className="text-[11px] text-stone-550 leading-relaxed mt-1 font-mono">
                      Lina will scope an interactive blueprint complete with components, timeline estimation, and cloud architecture.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Leads submission consultation card */}
            <div id="lead-capture-form" className="mt-auto">
              <div className="p-6 rounded-xl bg-gradient-to-b from-stone-900/50 to-transparent border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                  <ShieldCheck className="w-8 h-8 text-amber-200" />
                </div>

                <h4 className="text-sm font-semibold tracking-wide text-white mb-1 font-serif">
                  Ready to launch your MVP?
                </h4>
                <p className="text-xs text-stone-400 leading-relaxed mb-6">
                  Lawal offers free 15-minute consultations to review roadmap logic, secure cloud deployment specifications, and quote production budgets.
                </p>

                {leadSubmitted ? (
                  <div className="bg-amber-200/5 border border-amber-200/20 p-4 rounded-lg text-center space-y-2">
                    <Check className="w-5 h-5 text-amber-200 mx-auto" strokeWidth={3} />
                    <p className="text-xs font-semibold text-white">Inquiry Saved Successfully!</p>
                    <p className="text-[11px] text-stone-400 font-sans leading-relaxed">
                      Lawal will inspect your {currentMvpPlan ? currentMvpPlan.title : "proposition"} blueprint details and reach out to schedule within 24 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleConsultSubmit} className="space-y-3">
                    <div>
                      <input 
                        type="text" 
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Your Name (e.g. Sarah Chen)" 
                        className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 px-3.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-amber-200-50"
                      />
                    </div>
                    <div>
                      <input 
                        type="email" 
                        required
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder="work@email.com" 
                        className="w-full bg-stone-900 border border-stone-800 rounded-lg py-2.5 px-3.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-amber-200-50"
                      />
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={leadSubmitting || !leadName || !leadEmail}
                      className="w-full bg-amber-200 hover:bg-white text-black py-3 rounded-lg text-xs font-semibold tracking-widest uppercase transition-all disabled:opacity-40"
                    >
                      {leadSubmitting ? "Dispatching Brief..." : "Request Call Spec"}
                    </button>
                    
                    <span className="block text-[9px] text-stone-600 text-center uppercase tracking-widest mt-1">
                      🔒 No sales pitch, secure studio storage
                    </span>
                  </form>
                )}
              </div>
            </div>

          </div>
        </main>
      )}

      {/* Persistent global footer */}
      <footer className="h-12 border-t border-white/5 flex items-center px-6 sm:px-10 bg-[#080808] justify-between text-[10px] text-stone-600 font-mono tracking-widest">
        <p>© 2026 LAWAL AI SYSTEM // DIGITAL STRATEGY STUDIO</p>
        <div className="flex gap-4 items-center">
          <div className="w-1.5 h-1.5 rounded bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.7)]" />
          <span className="text-[9px] text-stone-500 uppercase tracking-tighter">Strategist Lina Online</span>
        </div>
      </footer>
    </div>
  );
}
