import ChatWidgetFull from '@/components/ChatWidgetFull';

export const metadata = {
  title: 'InfoGain Soft – Chat',
  robots: 'noindex',
};

export default function WidgetPage() {
  return (
    <html lang="en" style={{ height: '100%' }}>
      <body style={{ margin: 0, padding: 0, height: '100%', overflow: 'hidden' }}>
        <ChatWidgetFull />
      </body>
    </html>
  );
}
