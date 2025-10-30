import React, { useState, useRef, useEffect, useCallback } from 'react';
import { type Chat } from '@google/genai';
import { createChat } from '../services/geminiService';
import { type ChatMessage } from '../types';
import { BotIcon, CloseIcon, SendIcon, LoadingSpinnerIcon } from './icons';

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatRef.current) {
      chatRef.current = createChat();
      setMessages([
        { id: 'initial', role: 'model', text: "Bonjour ! Je suis votre assistant de carrière. Comment puis-je vous aider avec votre CV ou votre recherche d'emploi ?" }
      ]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || !chatRef.current) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    const loadingMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: '', isLoading: true };
    
    setMessages(prev => [...prev, userMessage, loadingMessage]);
    setInput('');

    try {
      const result = await chatRef.current.sendMessageStream({ message: input });
      let fullResponse = "";
      for await (const chunk of result) {
        fullResponse += chunk.text;
        setMessages(prev => prev.map(msg => 
            msg.id === loadingMessage.id ? { ...msg, text: fullResponse } : msg
        ));
      }
      
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessage.id ? { ...msg, isLoading: false } : msg
      ));

    } catch (error) {
      console.error('Chatbot error:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessage.id ? { ...msg, text: "Désolé, j'ai rencontré une erreur.", isLoading: false } : msg
      ));
    }
  }, [input]);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-primary rounded-full text-white flex items-center justify-center shadow-lg hover:bg-primary-hover transition-transform duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
        aria-label={isOpen ? 'Fermer le chat' : 'Ouvrir le chat'}
      >
        {isOpen ? <CloseIcon className="w-8 h-8" /> : <BotIcon className="w-8 h-8" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-full max-h-[600px] bg-card border border-border rounded-lg shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right animate-in fade-in-0 slide-in-from-bottom-5">
          <header className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-lg font-bold text-text-primary">Assistant Carrière</h3>
            <button onClick={() => setIsOpen(false)} className="text-text-secondary hover:text-text-primary">
              <CloseIcon className="w-6 h-6" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'model' && <div className="w-8 h-8 bg-primary rounded-full flex-shrink-0 flex items-center justify-center"><BotIcon className="w-5 h-5 text-white"/></div>}
                <div className={`max-w-xs md:max-w-sm rounded-lg px-4 py-2 ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-secondary text-text-primary rounded-bl-none'}`}>
                  {msg.isLoading ? (
                    <div className="flex items-center space-x-2">
                       <LoadingSpinnerIcon className="w-4 h-4"/> <span>Réflexion...</span>
                    </div>
                  ) : (
                    <p className="text-sm break-words">{msg.text}</p>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-border">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Posez une question..."
                className="flex-1 bg-secondary border border-border rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-primary text-text-secondary"
              />
              <button onClick={handleSend} className="bg-primary p-2 rounded-full text-white hover:bg-primary-hover disabled:bg-gray-500" disabled={!input.trim()}>
                <SendIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};