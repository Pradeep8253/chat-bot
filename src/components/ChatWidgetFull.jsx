'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Star, Phone, Loader2 } from 'lucide-react';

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
        <Star key={i} size={11} fill={i <= rating ? '#f59e0b' : 'none'} stroke={i <= rating ? '#f59e0b' : '#d1d5db'} />
      ))}
    </div>
  );
}

export default function ChatWidgetFull() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showReviews, setShowReviews] = useState(false);
  const [sessionData, setSessionData] = useState({});
  const [leadSaved, setLeadSaved] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    setMessages([{
      id: generateId(),
      role: 'assistant',
      content: "Hi there! 👋 I'm **Aria**, your AI assistant from InfoGain Soft.\n\nHow can I help you today? Whether it's a website, mobile app, or custom software — I'm here to guide you!",
      timestamp: new Date(),
    }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showReviews]);

  const saveLead = useCallback(async (lead) => {
    if (leadSaved) return;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lead,
          sessionId: sessionId.current,
          source: typeof window !== 'undefined' ? window.location.hostname : 'widget',
        }),
      });
      if (res.ok) setLeadSaved(true);
    } catch (e) { console.error(e); }
  }, [leadSaved]);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (e) { console.error(e); }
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
        setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: data.message, timestamp: new Date() }]);
      }
      if (data.showReviews) { setShowReviews(true); fetchReviews(); }
      if (data.leadCaptured) { setSessionData(prev => ({ ...prev, ...data.leadCaptured })); saveLead(data.leadCaptured); }
    } catch (e) {
      setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: "Sorry, I'm having trouble right now. Please WhatsApp us directly!", timestamp: new Date() }]);
    } finally { setLoading(false); }
  }, [input, loading, messages, sessionData, fetchReviews, saveLead]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatMessage = (text) =>
    text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');

  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919999999999'}`;

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 px-4 py-3 flex items-center gap-3 flex-shrink-0 shadow-lg">
        <div className="relative">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-sm">A</div>
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-blue-700" />
        </div>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">Aria – InfoGain Soft</p>
          <p className="text-blue-200 text-xs">AI Assistant · Online</p>
        </div>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 bg-green-500 hover:bg-green-400 text-white text-xs font-semibold px-2.5 py-1.5 rounded-full transition-colors">
          <Phone size={10} /><span>WhatsApp</span>
        </a>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 chat-scroll">
        {messages.map(msg => (
          <div key={msg.id} className={`flex message-appear ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1">A</div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'}`}
              dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
            />
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">A</div>
            <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm border border-gray-100">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => <div key={i} className="typing-dot w-2 h-2 bg-blue-400 rounded-full" />)}
              </div>
            </div>
          </div>
        )}
        {showReviews && reviews.length > 0 && (
          <div className="space-y-2 message-appear">
            <p className="text-xs text-gray-500 text-center">⭐ Google Reviews</p>
            {reviews.slice(0, 3).map((r, i) => (
              <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{r.author.charAt(0)}</div>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{r.author}</p>
                    <div className="flex items-center gap-1"><StarRating rating={r.rating} /><span className="text-gray-400 text-xs">{r.time}</span></div>
                  </div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{r.text}</p>
              </div>
            ))}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick replies */}
      {messages.length <= 1 && (
        <div className="px-3 py-2 border-t border-gray-100 bg-white flex gap-2 overflow-x-auto flex-shrink-0">
          {['Web Development', 'Mobile App', 'Get a Quote', 'Reviews'].map(q => (
            <button key={q} onClick={() => { setInput(q); setTimeout(sendMessage, 50); }}
              className="text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-3 py-1.5 whitespace-nowrap hover:bg-blue-100 transition-colors flex-shrink-0">
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-3 py-2.5 bg-white border-t border-gray-100 flex items-end gap-2 flex-shrink-0">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px'; }}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          rows={1}
          className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
          style={{ minHeight: '38px', maxHeight: '80px' }}
        />
        <button onClick={sendMessage} disabled={!input.trim() || loading}
          className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center text-white transition-all active:scale-95 flex-shrink-0">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </div>
    </div>
  );
}
