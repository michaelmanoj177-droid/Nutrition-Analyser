import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../services/api'
import {
  Bot,
  X,
  Send,
  Sparkles,
  ChevronDown,
  Dumbbell,
  Flame,
  Utensils,
  Zap,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react'

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "### 👋 Hello! I'm your AI Voice & Diet Assistant\n\nTap the **Microphone icon** below to speak your question, or select a diet suggestion!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [speechEnabled, setSpeechEnabled] = useState(true)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join('')

        setInput(transcript)
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
    }
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Voice recognition is not supported on this browser. Please use Chrome or Edge.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
    } else {
      setInput('')
      recognitionRef.current.start()
    }
  }

  // Text-to-Speech Voice Output Synthesizer
  const speakText = (text) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return

    window.speechSynthesis.cancel() // Stop previous speech
    // Clean markdown hashes/asterisks for natural speech
    const cleanText = text
      .replace(/###/g, '')
      .replace(/\*\*/g, '')
      .replace(/#/g, '')
      .replace(/---/g, '')
      .replace(/💡/g, '')
      .replace(/🥗/g, '')
      .replace(/🔥/g, '')
      .replace(/💪/g, '')
      .trim()

    const utterance = new SpeechSynthesisUtterance(cleanText)
    utterance.rate = 1.05
    utterance.pitch = 1.0
    window.speechSynthesis.speak(utterance)
  }

  const handleSend = async (textToSend) => {
    const query = textToSend || input
    if (!query.trim() || loading) return

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop()
    }

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    if (!textToSend) setInput('')
    setLoading(true)

    try {
      const res = await api.post('/chatbot/chat', { message: query })
      const botReplyText = res.data.reply
      const botReply = {
        id: Date.now() + 1,
        sender: 'bot',
        text: botReplyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, botReply])
      speakText(botReplyText)
    } catch (err) {
      const errorReply = {
        id: Date.now() + 1,
        sender: 'bot',
        text: '### ⚠️ AI Assistant Offline\nCould not fetch response. Please ensure backend server is active.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages((prev) => [...prev, errorReply])
    } finally {
      setLoading(false)
    }
  }

  const quickPrompts = [
    { label: 'Suggest a Diet Plan', query: 'Suggest a personalized diet plan for me', icon: Utensils },
    { label: 'Fat Loss Strategy', query: 'How to lose weight effectively?', icon: Flame },
    { label: 'Muscle Protein Guide', query: 'How much protein do I need for muscle gain?', icon: Dumbbell },
    { label: 'Pre-Workout Snacks', query: 'What should I eat before and after workout?', icon: Zap },
  ]

  return (
    <>
      {/* Floating 3D Launcher Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-amber-400 text-slate-950 font-bold shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-300/40 flex items-center gap-3 group"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-slate-950" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 absolute -top-1 -right-1 animate-ping" />
          </div>
          <span className="hidden sm:inline font-display text-xs uppercase tracking-wider font-extrabold text-slate-950">
            AI Voice Chatbot
          </span>
          <Mic className="w-4 h-4 text-slate-950 animate-pulse" />
        </motion.button>
      )}

      {/* Expanded Glassmorphic Chatbot Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            className="fixed bottom-6 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] h-[590px] max-h-[85vh] rounded-3xl glass-panel border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden backdrop-blur-2xl"
          >
            {/* Window Header */}
            <div className="p-4 bg-slate-950/80 border-b border-emerald-500/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-[1px] shadow-[0_0_12px_rgba(16,185,129,0.4)]">
                  <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                    <Bot className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-sm text-white">AI Voice & Diet Assistant</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]" />
                  </div>
                  <p className="text-[10px] text-slate-400">Voice Recognition & Synthesis Active</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Voice Output Mute/Unmute */}
                <button
                  onClick={() => setSpeechEnabled(!speechEnabled)}
                  className={`p-1.5 rounded-xl transition-colors ${
                    speechEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-900 text-slate-500'
                  }`}
                  title={speechEnabled ? 'Voice Reader On' : 'Voice Reader Off'}
                >
                  {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user'
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                        isUser
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-medium rounded-tr-none shadow-[0_4px_15px_rgba(16,185,129,0.3)]'
                          : 'bg-slate-900/90 text-slate-200 border border-emerald-500/20 rounded-tl-none shadow-md'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.time}</span>
                  </div>
                )
              })}

              {isListening && (
                <div className="flex items-center gap-2 text-rose-400 text-xs py-2 bg-rose-950/40 rounded-xl px-3 border border-rose-500/30 animate-pulse">
                  <Mic className="w-4 h-4 text-rose-400 animate-bounce" />
                  <span>Listening to your voice... Speak now!</span>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-emerald-400 text-xs py-2 bg-slate-900/60 rounded-xl px-3 border border-emerald-500/20 max-w-[200px]">
                  <Sparkles className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Synthesizing voice response…</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Pills */}
            <div className="px-3 py-2 bg-slate-950/60 border-t border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {quickPrompts.map((item, idx) => {
                const Icon = item.icon
                return (
                  <button
                    key={idx}
                    onClick={() => handleSend(item.query)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-950/60 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium whitespace-nowrap transition-colors"
                  >
                    <Icon className="w-3 h-3 text-emerald-400" />
                    {item.label}
                  </button>
                )
              })}
            </div>

            {/* Voice Input & Action Bar */}
            <div className="p-3 bg-slate-950/90 border-t border-emerald-500/20 flex items-center gap-2">
              {/* Microphone Toggle Button */}
              <button
                onClick={toggleListening}
                className={`p-2.5 rounded-xl border transition-all active:scale-95 ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.6)] animate-pulse'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-400 hover:text-emerald-400'
                }`}
                title={isListening ? 'Stop Listening' : 'Speak Question with Microphone'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isListening ? 'Listening...' : 'Type or tap Mic to speak...'}
                className="flex-1 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
              />

              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
