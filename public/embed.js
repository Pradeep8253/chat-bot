/**
 * InfoGain Soft Chatbot Embed Script
 * Add this to any page to embed the chatbot:
 * 
 * <script src="https://chat.infogainsoft.in/embed.js" defer></script>
 */
(function () {
  const CHATBOT_URL = document.currentScript?.src
    ? new URL(document.currentScript.src).origin
    : 'https://chat.infogainsoft.in';

  const WHATSAPP_NUMBER = '919999999999'; // Update this

  // Create launcher button
  const btn = document.createElement('button');
  btn.id = 'ig-chat-launcher';
  btn.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
    <span id="ig-unread-badge" style="position:absolute;top:-4px;right:-4px;width:16px;height:16px;background:#ff6b2b;color:white;border-radius:50%;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;">1</span>
  `;

  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '999999',
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #3b5bdb, #2340b0)',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 24px rgba(59,91,219,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  });

  btn.addEventListener('mouseenter', () => {
    btn.style.transform = 'scale(1.08)';
    btn.style.boxShadow = '0 6px 30px rgba(59,91,219,0.5)';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'scale(1)';
    btn.style.boxShadow = '0 4px 24px rgba(59,91,219,0.4)';
  });

  // Create iframe panel
  const panel = document.createElement('div');
  panel.id = 'ig-chat-panel';
  Object.assign(panel.style, {
    position: 'fixed',
    bottom: '86px',
    right: '20px',
    zIndex: '999998',
    width: '380px',
    maxWidth: 'calc(100vw - 32px)',
    height: '580px',
    maxHeight: 'calc(100vh - 110px)',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
    transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease',
    transform: 'translateY(20px) scale(0.95)',
    opacity: '0',
    pointerEvents: 'none',
    border: '1px solid rgba(0,0,0,0.08)',
  });

  const iframe = document.createElement('iframe');
  iframe.src = `${CHATBOT_URL}/widget?origin=${encodeURIComponent(window.location.origin)}`;
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  iframe.allow = 'clipboard-write';
  iframe.title = 'InfoGain Soft Chat';
  panel.appendChild(iframe);

  let isOpen = false;

  btn.addEventListener('click', () => {
    isOpen = !isOpen;
    if (isOpen) {
      panel.style.transform = 'translateY(0) scale(1)';
      panel.style.opacity = '1';
      panel.style.pointerEvents = 'auto';
      btn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      const badge = document.getElementById('ig-unread-badge');
      if (badge) badge.style.display = 'none';
    } else {
      panel.style.transform = 'translateY(20px) scale(0.95)';
      panel.style.opacity = '0';
      panel.style.pointerEvents = 'none';
      btn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    }
  });

  document.body.appendChild(panel);
  document.body.appendChild(btn);
})();
