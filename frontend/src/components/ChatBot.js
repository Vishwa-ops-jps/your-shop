import React, { useEffect, useRef, useState } from 'react';
import '../styles/ChatBot.css';

// Edit this list to add, remove, or change what the bot can answer.
// Each entry is checked against the visitor's message — the entry whose
// keywords match the most words wins. Keep keywords lowercase.
const FAQ_DATA = [
  {
    "topic": "Shipping",
    "keywords": [
      "shipping",
      "delivery"
    ],
    "answer": "[Add delivery time and charges]"
  },
  {
    "topic": "Returns",
    "keywords": [
      "return",
      "refund",
      "exchange"
    ],
    "answer": "[Add the return policy]"
  },
  {
    "topic": "Payment",
    "keywords": [
      "payment",
      "upi",
      "card",
      "cod"
    ],
    "answer": "We accept UPI, cards and cash on delivery."
  },
  {
    "topic": "Categories",
    "keywords": [
      "category",
      "categories",
      "products",
      "clothes"
    ],
    "answer": "We have clothes for Men, Women and Kids."
  },
  {
    "topic": "Contact",
    "keywords": [
      "contact",
      "phone",
      "whatsapp"
    ],
    "answer": "Use the WhatsApp button to reach us."
  }
];

const FALLBACK_ANSWER = 'I don\u2019t have an answer for that yet — message us on WhatsApp at 0000000000 and we\u2019ll help directly.';

function findAnswer(message) {
  const words = message.toLowerCase();
  let best = null;
  let bestScore = 0;
  FAQ_DATA.forEach((entry) => {
    const score = entry.keywords.reduce((sum, kw) => (words.includes(kw) ? sum + 1 : sum), 0);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  });
  return best ? best.answer : FALLBACK_ANSWER;
}

const QUICK_TOPICS = ['Shipping', 'Returns', 'Payment', 'Categories', 'Contact'];

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I\u2019m the Your Store assistant. Ask me about shipping, returns, payment, or our categories \u2014 or tap a quick topic below.' },
  ]);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const answer = findAnswer(trimmed);
    setMessages((prev) => [...prev, { from: 'user', text: trimmed }, { from: 'bot', text: answer }]);
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      <button
        className="chatbot-float"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        title="Ask a question"
      >
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <span>Your Store Assistant</span>
            <small>Instant answers to common questions</small>
          </div>

          <div className="chatbot-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chatbot-msg ${m.from}`}>{m.text}</div>
            ))}
          </div>

          <div className="chatbot-quick-topics">
            {QUICK_TOPICS.map((topic) => (
              <button key={topic} type="button" onClick={() => send(topic)}>{topic}</button>
            ))}
          </div>

          <form className="chatbot-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Type your question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Send">➤</button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBot;
