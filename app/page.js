'use client'
import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import DiffCard from '../components/DiffCard'


const RAILWAY_URL = 'https://positive-serenity-production-ddc5.up.railway.app'

export default function Home() {
  const [messages, setMessages] = useState([
    {
      role: 'consultant',
      message: 'สวัสดีค่ะ! Hi there! 🌿 I\'m your Issa Compass visa assistant. How can I help you with your Thailand visa journey today?'
    }
  ])
  const [input, setInput] = useState('')
  const [loadingReply, setLoadingReply] = useState(false)
  const [loadingLearn, setLoadingLearn] = useState(false)
  const bottomRef = useRef(null)
  const [latestDiff, setLatestDiff] = useState(null)
  const [currentPrompt, setCurrentPrompt] = useState('Initial version')
  const [consultantMode, setConsultantMode] = useState(false)
  const [consultantAnswer, setConsultantAnswer] = useState('')
  useEffect(() => {
    const fetchCurrentPrompt = async () => {
      try {
        const res = await fetch(`${RAILWAY_URL}/get-prompt`)
        const data = await res.json()
        setCurrentPrompt(data.prompt)
      } catch (e) {
        // silently fail
      }
    }
    fetchCurrentPrompt()
  }, [])

  useEffect(() => {
    const handleHotkey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'F') {
        e.preventDefault()
        setConsultantMode(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleHotkey)
    return () => window.removeEventListener('keydown', handleHotkey)
  }, [])

  const sendMessage = async () => {
    if (!input.trim() || loadingReply) return
  
    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'client', message: userMessage }])
    setLoadingReply(true)
  
    try {
      const response = await fetch(`${RAILWAY_URL}/generate-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSequence: userMessage,
          chatHistory: messages
        })
      })
      const data = await response.json()
      setMessages(prev => [...prev, { role: 'consultant', message: data.aiReply }])
      setLoadingReply(false) // ✅ unblock typing NOW!!
  
      // Learn silently in background
      setLoadingLearn(true)
      const improveRes = await fetch(`${RAILWAY_URL}/improve-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSequence: userMessage,
          chatHistory: messages,
          consultantReply: data.aiReply
        })
      })
      const improveData = await improveRes.json()
      setLatestDiff({
        oldPrompt: currentPrompt,
        newPrompt: improveData.updatedPrompt
      })
      setCurrentPrompt(improveData.updatedPrompt)
  
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'consultant',
        message: 'Sorry, something went wrong. Please try again!'
      }])
    } finally {
      setLoadingReply(false)
      setLoadingLearn(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const submitConsultantAnswer = async () => {
    if (!consultantAnswer.trim() || loadingReply) return
    
    const lastUserMessage = [...messages].reverse()
      .find(m => m.role === 'client')?.message || ''
  
    setLoadingReply(true)
    try {
      const improveRes = await fetch(`${RAILWAY_URL}/improve-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSequence: lastUserMessage,
          chatHistory: messages,
          consultantReply: consultantAnswer
        })
      })
      const improveData = await improveRes.json()
      setLatestDiff({
        oldPrompt: currentPrompt,
        newPrompt: improveData.updatedPrompt
      })
      setCurrentPrompt(improveData.updatedPrompt)
      setConsultantAnswer('')
      setConsultantMode(false)
    } catch (error) {
      console.error('Consultant submit failed', error)
    } finally {
      setLoadingReply(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F0E8] flex flex-col relative z-10">
      {/* Header */}
      <header className="bg-[#4A2C1A]">
     <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[#C4783A] flex items-center justify-center text-white text-sm font-bold">
          IC
        </div>
        <div>
        <h1 className="font-display text-[#F5F0E8] font-semibold text-lg leading-none">
        Issa Compass
        </h1>
          <p className="text-[#C4783A] text-xs mt-0.5">AI Visa Assistant</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#7AAB6D] animate-pulse"></div>
          <span className="text-[#C4783A] text-xs">Online</span>
        </div>
      </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 max-w-2xl w-full mx-auto">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === 'client' ? 'flex-row-reverse' : 'flex-row'}`}
            style={{ animation: 'fadeUp 0.3s ease forwards', opacity: 0, animationDelay: '0.05s' }}
          >
            {msg.role === 'consultant' && (
              <div className="w-8 h-8 rounded-full bg-[#C4783A] flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">
                IC
              </div>
            )}
            <div
              className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'client'
                  ? 'bg-[#4A2C1A] text-[#F5F0E8] rounded-tr-sm'
                  : 'bg-white text-[#4A2C1A] rounded-tl-sm shadow-md'
              }`}
            >
              <ReactMarkdown>{msg.message}</ReactMarkdown>
            </div>
          </div>
        ))}

        {loadingReply && (
          <div className="flex gap-3 flex-row">
            <div className="w-8 h-8 rounded-full bg-[#C4783A] flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">
              IC
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex gap-1 items-center">
              <span className="w-2 h-2 bg-[#C4783A] rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
              <span className="w-2 h-2 bg-[#C4783A] rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
              <span className="w-2 h-2 bg-[#C4783A] rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
            </div>
          </div>
        )}
        {loadingLearn && (
          <div className="flex items-center gap-2 px-4">
            <span className="text-xs text-[#A89880] animate-pulse">🧠 Learning from this conversation...</span>
          </div>
        )}
        {latestDiff && (
          <DiffCard 
            key={latestDiff.newPrompt}
            oldPrompt={latestDiff.oldPrompt} 
            newPrompt={latestDiff.newPrompt} 
          />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-[#E8E0D0] w-full">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <div className="flex gap-3 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your visa..."
            rows={1}
            className="flex-1 resize-none bg-[#F5F0E8] rounded-xl px-4 py-3 text-sm text-[#4A2C1A] placeholder-[#A89880] focus:outline-none focus:ring-2 focus:ring-[#C4783A]/30 max-h-32"
          />
          <button
            onClick={sendMessage}
            disabled={loadingReply || !input.trim()}
            className="bg-[#C4783A] hover:bg-[#A8622E] disabled:opacity-40 text-white rounded-xl px-4 py-3 text-sm font-medium transition-colors"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-[#A89880] mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
      </div>
      </div>
      <style jsx>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {/* Consultant Side Panel */}
        {consultantMode && (
          <div className="fixed top-0 right-0 h-full w-80 bg-[#2C1810] shadow-2xl z-50 flex flex-col"
            style={{ animation: 'slideIn 0.3s ease forwards' }}>
            
            {/* Panel Header */}
            <div className="px-5 py-4 border-b border-[#4A2C1A] flex items-center justify-between">
              <div>
                <p className="text-[#C4783A] text-xs font-medium uppercase tracking-widest">Consultant Mode</p>
                <p className="text-[#F5F0E8] text-sm font-semibold mt-0.5">Override AI Response</p>
              </div>
              <button onClick={() => setConsultantMode(false)}
                className="text-[#A89880] hover:text-[#F5F0E8] text-lg transition-colors">✕</button>
            </div>

            {/* Last user message for context */}
            <div className="px-5 py-3 border-b border-[#4A2C1A]">
              <p className="text-[#A89880] text-xs uppercase tracking-widest mb-1">User asked~</p>
              <p className="text-[#F5F0E8] text-xs leading-relaxed">
                {[...messages].reverse().find(m => m.role === 'client')?.message || 'No message yet'}
              </p>
            </div>

            {/* Consultant input */}
            <div className="flex-1 px-5 py-4 flex flex-col gap-3">
              <p className="text-[#A89880] text-xs uppercase tracking-widest">Your better answer~</p>
              <textarea
                value={consultantAnswer}
                onChange={(e) => setConsultantAnswer(e.target.value)}
                placeholder="Type the ideal consultant response here..."
                className="flex-1 resize-none bg-[#4A2C1A] rounded-xl px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A89880] focus:outline-none focus:ring-2 focus:ring-[#C4783A]/30"
              />
              <button
                onClick={submitConsultantAnswer}
                disabled={loadingReply || !consultantAnswer.trim()}
                className="bg-[#C4783A] hover:bg-[#A8622E] disabled:opacity-40 text-white rounded-xl px-4 py-3 text-sm font-semibold transition-colors"
              >
                Submit & Train AI 🧠
              </button>
            </div>

            <p className="text-center text-[#A89880] text-xs pb-4">Press Ctrl+Shift+F (Win) · Cmd+Shift+F (Mac) to close</p>
          </div>
        )}
    </main>
  )
}