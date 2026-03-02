import ChatWidget from '@/components/ChatWidget';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      {/* Demo background */}
      <div className="text-center text-white max-w-lg">
        <div className="mb-6 inline-block">
          <div className="w-16 h-16 bg-gradient-to-br from-brand-500 to-accent rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <span className="text-2xl font-bold">IG</span>
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: 'DM Serif Display, serif' }}>
          InfoGain Soft
        </h1>
        <p className="text-blue-200 text-lg mb-2">AI-Powered Chatbot Demo</p>
        <p className="text-blue-300/70 text-sm">
          Click the chat button in the bottom right to start a conversation with Aria, our AI assistant.
        </p>
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          {['Web Dev', 'Mobile Apps', 'AI Solutions'].map(s => (
            <div key={s} className="bg-white/5 rounded-xl p-3 border border-white/10">
              <span className="text-sm text-blue-200">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </main>
  );
}
