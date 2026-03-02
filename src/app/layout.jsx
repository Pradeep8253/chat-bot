import './globals.css';

export const metadata = {
  title: 'InfoGain Soft – AI Assistant',
  description: 'Chat with Aria, your AI assistant from InfoGain Soft',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
