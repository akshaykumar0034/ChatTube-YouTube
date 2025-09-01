import { useState, useRef, useEffect } from 'react';

// helper to format AI text into structured JSX
const formatMessage = (text) => {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);

  const listItems = [];
  const paragraphs = [];
  
  lines.forEach((line, idx) => {
    const match = line.match(/^(\d+)\.\s+(.*)/);
    if (match) {
      listItems.push(match[2]);
    } else {
      if (listItems.length > 0) {
        paragraphs.push(
          <ol key={`list-${idx}`} className="list-decimal list-inside space-y-1 pl-4 text-sm">
            {listItems.map((li, i) => <li key={i}>{li}</li>)}
          </ol>
        );
        listItems.length = 0;
      }
      paragraphs.push(<p key={`p-${idx}`} className="text-sm leading-relaxed mb-2">{line}</p>);
    }
  });

  if (listItems.length > 0) {
    paragraphs.push(
      <ol key="final-list" className="list-decimal list-inside space-y-1 pl-4 text-sm">
        {listItems.map((li, i) => <li key={i}>{li}</li>)}
      </ol>
    );
  }

  return paragraphs;
};

const ChatContainer = ({ messages, onSendMessage, sessionId, isTyping }) => {
  const [input, setInput] = useState('');
  const chatMessagesRef = useRef(null);

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isDisabled = !sessionId || isTyping;

  return (
    <section className="flex-1 min-w-[400px] bg-[#181818] rounded-xl flex flex-col shadow-lg max-h-[calc(100vh-8rem)]">
      <div className="p-5 border-b border-[#3f3f3f] bg-gradient-to-br from-[#ff6b6b] to-[#ee5a5a] rounded-t-xl">
        <h2 className="text-lg font-semibold text-white mb-1">🤖 AI Video Chat</h2>
        <p className="text-sm text-white/80">Ask questions about the video content</p>
      </div>
      
      <div className="flex-1 p-5 overflow-y-auto min-h-[300px]" ref={chatMessagesRef}>
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`mb-4 p-3 rounded-2xl max-w-[85%] animate-slide-in ${
              msg.sender === 'user' 
                ? 'bg-[#065fd4] ml-auto rounded-br-md text-white' 
                : 'bg-[#3f3f3f] rounded-bl-md text-white'
            }`}
          >
            {msg.sender === 'user' 
              ? <p className="text-sm leading-snug">{msg.text}</p> 
              : <div className="space-y-2">{formatMessage(msg.text)}</div>
            }
          </div>
        ))}
        {isTyping && (
          <div className="mb-4 p-3 rounded-2xl max-w-[85%] bg-[#3f3f3f] rounded-bl-md animate-slide-in">
            <p className="text-sm leading-snug animate-pulse">...</p>
          </div>
        )}
      </div>
      
      <div className="p-5 border-t border-[#3f3f3f]">
        <div className="flex gap-3 items-end">
          <textarea 
            className="flex-1 bg-[#0f0f0f] border border-[#3f3f3f] rounded-2xl px-4 py-3 text-sm text-white outline-none resize-none min-h-[44px] max-h-[100px] focus:border-[#065fd4]" 
            placeholder="Ask anything about the video..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            rows="1"
            disabled={isDisabled}
          ></textarea>
          <button 
            className={`w-11 h-11 rounded-full flex items-center justify-center text-white text-lg transition-all ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'bg-gradient-to-br from-[#ff6b6b] to-[#ee5a5a] cursor-pointer hover:scale-105 hover:shadow-[0_4px_12px_rgba(255,107,107,0.3)]'}`}
            onClick={handleSend}
            disabled={isDisabled}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 11L11 13" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ChatContainer;