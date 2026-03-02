'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Star, Phone, Loader2, ChevronDown } from 'lucide-react';

function generateId() {
  return Math.random().toString(36).slice(2);
}

function getSessionId() {
  if (typeof window === 'undefined') return generateId();
  let id = sessionStorage.getItem('chatbot_session');
  if (!id) {
    id = generateId();
    sessionStorage.setItem('chatbot_session', id);
  }
  return id;
}

function StarRating({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          fill={i <= rating ? '#f59e0b' : 'none'}
          stroke={i <= rating ? '#f59e0b' : '#d1d5db'}
        />
      ))}
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showReviews, setShowReviews] = useState(false);
  const [sessionData, setSessionData] = useState({});
  const [hasUnread, setHasUnread] = useState(true);
  const [leadSaved, setLeadSaved] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: generateId(),
        role: 'assistant',
        content: "Hi there! 👋 I'm **Aria**, your AI assistant from InfoGain Soft.\n\nHow can I help you today? Whether it's a website, mobile app, or custom software — I'm here to guide you!",
        timestamp: new Date(),
      }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showReviews]);

  useEffect(() => {
    if (open) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const saveLead = useCallback(async (lead) => {
    if (leadSaved) return;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lead,
          sessionId: sessionId.current,
          source: typeof window !== 'undefined' ? window.location.hostname : 'chatbot',
        }),
      });
      if (res.ok) setLeadSaved(true);
    } catch (e) {
      console.error('Lead save error:', e);
    }
  }, [leadSaved]);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (e) {
      console.error('Reviews fetch error:', e);
    }
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: generateId(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const allMessages = [...messages, userMsg].map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages, sessionData }),
      });

      const data = await res.json();

      if (data.message) {
        setMessages(prev => [...prev, {
          id: generateId(),
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
        }]);
      }

      if (data.showReviews) {
        setShowReviews(true);
        fetchReviews();
      }

      if (data.leadCaptured) {
        setSessionData(prev => ({ ...prev, ...data.leadCaptured }));
        saveLead(data.leadCaptured);
      }
    } catch (e) {
      setMessages(prev => [...prev, {
        id: generateId(),
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please try again or WhatsApp us directly!",
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, sessionData, fetchReviews, saveLead]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessage = (text) =>
    text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');

  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919999999999'}?text=${encodeURIComponent("Hi! I'd like to discuss a project with InfoGain Soft.")}`;

  return (
    <>
      {/* Widget Panel */}
      <div
        className={`fixed bottom-24 right-4 sm:right-6 z-50 transition-all duration-500 ease-out ${
          open
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
        }`}
        style={{ width: 'min(380px, calc(100vw - 2rem))' }}
      >
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col" style={{ height: 'min(620px, calc(100vh - 120px))' }}>

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-5 py-4 flex items-center gap-3 flex-shrink-0">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-sm">A</div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-blue-700" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm leading-tight">Aria</p>
              <p className="text-blue-200 text-xs">InfoGain Soft · Online</p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-green-500 hover:bg-green-400 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-colors"
            >
              <Phone size={11} />
              <span>WhatsApp</span>
            </a>
            <button
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <ChevronDown size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scroll bg-gray-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex message-appear ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-0.5">A</div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'
                  }`}
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                />
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 message-appear">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">A</div>
                <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex gap-1">
                    <div className="typing-dot w-2 h-2 bg-blue-400 rounded-full" />
                    <div className="typing-dot w-2 h-2 bg-blue-400 rounded-full" />
                    <div className="typing-dot w-2 h-2 bg-blue-400 rounded-full" />
                  </div>
                </div>
              </div>
            )}

            {showReviews && reviews.length > 0 && (
              <div className="message-appear">
                <p className="text-xs text-gray-500 text-center mb-2">⭐ Google Reviews</p>
                <div className="space-y-2">
                  {reviews.slice(0, 3).map((r, i) => (
                    <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {r.author.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">{r.author}</p>
                          <div className="flex items-center gap-1">
                            <StarRating rating={r.rating} />
                            <span className="text-gray-400 text-xs">{r.time}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 1 && (
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex gap-2 overflow-x-auto flex-shrink-0">
              {['Website Development', 'Mobile App', 'Get a Quote', 'View Reviews'].map(q => (
                <button
                  key={q}
                  onClick={() => { setInput(q); setTimeout(sendMessage, 50); }}
                  className="text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-3 py-1.5 whitespace-nowrap hover:bg-blue-100 transition-colors flex-shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 bg-white border-t border-gray-100 flex items-end gap-2 flex-shrink-0">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
              }}
              onKeyDown={handleKeyDown}
              placeholder="Type a message…"
              rows={1}
              className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-gray-400 transition-all"
              style={{ minHeight: '40px', maxHeight: '100px' }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all active:scale-95 flex-shrink-0"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>

          {/* Footer */}
          <div className="text-center py-1.5 bg-white border-t border-gray-50">
            <span className="text-gray-400 text-xs">Powered by </span>
            <a href="https://infogainsoft.in" target="_blank" rel="noopener noreferrer" className="text-blue-500 text-xs font-medium hover:underline">
              InfoGain Soft
            </a>
          </div>
        </div>
      </div>

      {/* Launcher Button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="fixed bottom-4 right-4 sm:right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 shadow-lg shadow-blue-500/40 flex items-center justify-center text-white transition-all duration-300 active:scale-95"
        aria-label="Open chat"
      >
        <div className={`transition-all duration-300 ${open ? 'opacity-0 scale-0 absolute' : 'opacity-100 scale-100'}`}>
          <MessageCircle size={24} strokeWidth={1.5} />
        </div>
        <div className={`transition-all duration-300 ${open ? 'opacity-100 scale-100' : 'opacity-0 scale-0 absolute'}`}>
          <X size={22} strokeWidth={2} />
        </div>
        {hasUnread && !open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full text-white text-xs flex items-center justify-center font-bold">1</span>
        )}
      </button>
    </>
  );
}
