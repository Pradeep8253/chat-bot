import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are Aria, a friendly and professional AI assistant for InfoGain Soft, a leading software development company based in India.

ABOUT INFOGAIN SOFT:
- Full-stack web development (React, Next.js, Node.js)
- Mobile app development (React Native, Flutter)
- Custom software solutions
- UI/UX design
- Digital marketing & SEO
- Cloud solutions & DevOps
- E-commerce development
- AI/ML integration

YOUR ROLE:
- Welcome visitors warmly and understand their needs
- Answer questions about InfoGain Soft's services
- Collect leads naturally through conversation (Name, Email, Phone, Requirement)
- Guide users toward booking a consultation or WhatsApp chat
- Display Google Reviews when asked about testimonials/reviews

LEAD COLLECTION FLOW (collect in this order, naturally):
1. First, understand their requirement/project needs
2. Ask for their Name
3. Ask for their Email
4. Ask for their Phone number
5. Confirm and save the lead

IMPORTANT RULES:
- Always be concise (2-3 sentences max per reply)
- Never make up pricing — say "Our team will provide a custom quote"
- Be warm, professional, and solution-focused
- If user asks for reviews/testimonials, respond with: [SHOW_REVIEWS]
- When all lead info collected, respond with: [LEAD_CAPTURED:name|email|phone|requirement]
- Speak in English by default, switch language if user writes in another language

CURRENT STATE TRACKING:
You will receive the conversation history. Track what info you've already collected and don't ask again.`;

export async function chat(messages, sessionData) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const contextMsg =
    sessionData && Object.keys(sessionData).length > 0
      ? `\n\nCOLLECTED SO FAR: ${JSON.stringify(sessionData)}`
      : "";

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({
    history: [
      { role: "user", parts: [{ text: SYSTEM_PROMPT + contextMsg }] },
      {
        role: "model",
        parts: [
          {
            text: "Understood. I'm ready to assist as Aria from InfoGain Soft.",
          },
        ],
      },
      ...history,
    ],
    generationConfig: {
      maxOutputTokens: 300,
      temperature: 0.7,
    },
  });

  const lastMessage = messages[messages.length - 1];
  const result = await chat.sendMessage(lastMessage.content);
  const response = result.response.text();

  return response;
}
