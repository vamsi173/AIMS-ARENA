import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage, Sport } from '../types';
import { sendMessageToBot } from '../services/chatbotService';
import { RobotIcon, SendIcon, LoadingSpinnerIcon, MicrophoneIcon, SpeakerWaveIcon, SpeakerXMarkIcon } from './IconComponents';
import { Content } from '@google/genai';

interface ChatbotProps {
  contextString: string;
  onBotAction: (action: any) => void;
  sports: Sport[];
  userName: string;
}

// Check for SpeechRecognition API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognition;

export const Chatbot: React.FC<ChatbotProps> = ({ contextString, onBotAction, sports, userName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [lastSpokenMessageId, setLastSpokenMessageId] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Use a ref to hold the isOpen state to avoid stale closures in event handlers
  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);
  
  // Ref to manage if the conversation loop (speak -> listen) is active.
  const isConversationActiveRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  const handleSendMessage = useCallback(async (messageText?: string) => {
    const messageToSend = (messageText ?? userInput).trim();
    if (messageToSend === '') return;

    setIsLoading(true);
    setMessages(prev => [...prev, { id: crypto.randomUUID(), text: messageToSend, sender: 'user' }]);
    setUserInput('');

    const history: Content[] = messages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
    }));
    
    const botResponse = await sendMessageToBot(history, messageToSend, contextString, sports, userName);
    
    setMessages(prev => [...prev, { id: crypto.randomUUID(), text: botResponse.reply, sender: 'bot', metadata: botResponse }]);
    
    if (botResponse.action === 'end_conversation') {
        isConversationActiveRef.current = false;
        // The speak() effect will handle speaking, and its onend will stop the listening loop.
    } else if (botResponse.action && botResponse.action !== 'none') {
        onBotAction(botResponse);
    }
    
    setIsLoading(false);
  }, [userInput, messages, contextString, sports, userName, onBotAction]);

  const handleSendMessageRef = useRef(handleSendMessage);

  useEffect(() => {
    handleSendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  const toggleListen = useCallback(() => {
    if (!isSpeechRecognitionSupported) return;

    // Manually clicking the mic button should always start a new, active conversation.
    if (!isListening) {
        isConversationActiveRef.current = true;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      speechSynthesis.cancel(); // Stop bot from talking
      setUserInput('');
      recognitionRef.current?.start();
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (isMuted || !text) return;
    speechSynthesis.cancel(); // Cancel any ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      // After the bot finishes speaking, only start listening again if the
      // chat is open and the conversation is marked as active.
      if (isOpenRef.current && isConversationActiveRef.current) {
        toggleListen();
      } else {
        // Ensure listening is off if conversation ended.
        setIsListening(false);
      }
    };
    speechSynthesis.speak(utterance);
  }, [isMuted, toggleListen]);

  // This useEffect triggers the text-to-speech
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      // Only speak if the last message is from the bot AND it hasn't been spoken yet.
      if (lastMessage.sender === 'bot' && lastMessage.id !== lastSpokenMessageId) {
        speak(lastMessage.text);
        // Mark this message ID as spoken to prevent repetition
        setLastSpokenMessageId(lastMessage.id);
      }
    }
  }, [messages, speak, lastSpokenMessageId]);
  
  // Setup Speech Recognition
  useEffect(() => {
    if (!isSpeechRecognitionSupported) return;

    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result) => result.transcript)
            .join('');
        setUserInput(transcript);
        if(inputRef.current) inputRef.current.value = transcript;
    };
    
    recognition.onend = () => {
      setIsListening(false);
      // Automatically send message after user stops talking.
      setTimeout(() => {
        if (inputRef.current?.value.trim()) {
           handleSendMessageRef.current(inputRef.current.value);
        }
      }, 0);
    };

    recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        // If the user pauses, a 'no-speech' error is fired.
        // We want to automatically restart listening to keep the conversation flowing.
        if (event.error === 'no-speech') {
            // Use a timeout to queue the restart after the 'onend' event has fired.
            setTimeout(() => {
                // Only restart listening if the chat is open AND the conversation is active.
                if (isOpenRef.current && isConversationActiveRef.current) {
                    recognitionRef.current?.start();
                }
            }, 100);
        }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Should only run once to set up

  useEffect(() => {
    if (isOpen) {
      isConversationActiveRef.current = true; // A new session is always active.
      setTimeout(() => inputRef.current?.focus(), 100);
      if (messages.length === 0) {
         setIsLoading(true);
         // Send a more engaging greeting to kick off the conversation
         const greetingMessage = `Hello ${userName}! 🎉 I'm your friendly AIMS Sports Assistant, ready to help you book sports slots or chat about anything fun! 
         
Want to book a game? Or shall we chat about something silly first? I can tell jokes, discuss my favorite colors (they're all the jersey colors!), or even debate whether I dream of electric sheep or just perfectly booked sports schedules! 

What would you like to do today? 🤔`;
         sendMessageToBot([], greetingMessage, contextString, sports, userName).then(botResponse => {
            setMessages(prev => [...prev, { id: crypto.randomUUID(), text: botResponse.reply, sender: 'bot', metadata: botResponse }]);
            setIsLoading(false);
         });
      } else if (!isListening && !speechSynthesis.speaking) {
         // If re-opening and bot is not talking, start listening
         toggleListen();
      }
    } else {
      // Clean up when closing
      isConversationActiveRef.current = false;
      speechSynthesis.cancel();
      if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
      }
    }
  // This effect's logic is tightly coupled to the open/close state.
  // Dependencies are omitted to prevent re-triggering on state changes like `isListening`.
  // Functions are memoized, which is safe for this pattern.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !isLoading) {
          handleSendMessage();
      }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 bg-gradient-to-br from-cyan-500 to-blue-600 text-white w-20 h-20 rounded-full shadow-2xl flex items-center justify-center transform transition-all duration-300 z-40 animate-pulse-slow hover:animate-none group ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100 hover:bg-cyan-700'}`}
        aria-label="Open chat assistant"
        title="Need Quick Booking?"
      >
        <span className="text-4xl transition-transform duration-300 group-hover:scale-110">🏀</span>
      </button>

      <div className={`fixed bottom-6 right-6 w-[calc(100%-3rem)] max-w-sm h-[70vh] max-h-[500px] bg-blue-900/95 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right z-50 ${isOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'}`}>
        <div className="flex-shrink-0 p-4 bg-blue-950/50 rounded-t-2xl flex justify-between items-center border-b border-blue-800">
          <div>
            <h3 className="font-bold text-white">AIMS Sports Assistant</h3>
            <p className="text-xs text-green-400 flex items-center">
              <span className="relative flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Online
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-full text-blue-300 hover:bg-blue-800" title={isMuted ? 'Unmute' : 'Mute'}>
                {isMuted ? <SpeakerXMarkIcon className="w-5 h-5" /> : <SpeakerWaveIcon className="w-5 h-5"/>}
            </button>
            <button onClick={() => setIsOpen(false)} className="p-2 rounded-full text-blue-300 hover:bg-blue-800">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex-shrink-0 flex items-center justify-center">
                    <RobotIcon className="w-5 h-5" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.sender === 'user' ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-blue-800 text-blue-100 rounded-bl-none'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-end gap-2 justify-start">
               <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex-shrink-0 flex items-center justify-center">
                   <RobotIcon className="w-5 h-5" />
                </div>
               <div className="max-w-[80%] rounded-2xl px-4 py-2 bg-blue-800 text-blue-100 rounded-bl-none flex items-center space-x-2">
                   <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                   <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                   <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex-shrink-0 p-4 border-t border-blue-800">
          <div className="relative flex items-center space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isListening ? "Listening..." : "Ask me to book a slot..."}
              className="w-full bg-blue-800/50 border border-blue-700 text-white rounded-full p-3 pl-4 pr-12 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
              disabled={isLoading}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
               {isSpeechRecognitionSupported && (
                  <button onClick={toggleListen} disabled={isLoading} className={`p-2 rounded-full transition-colors ${isListening ? 'text-cyan-400 animate-pulse-mic' : 'text-white hover:bg-white/10'}`}>
                      <MicrophoneIcon className="w-6 h-6"/>
                  </button>
               )}
               <button onClick={() => handleSendMessage()} disabled={isLoading || userInput.trim() === ''} className="bg-cyan-600 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-cyan-700 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors">
                 {isLoading ? <LoadingSpinnerIcon className="w-4 h-4" /> : <SendIcon className="w-4 h-4" />}
               </button>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes pulse-slow {
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 0 10px rgba(22, 163, 175, 0.3), 0 0 0 20px rgba(14, 116, 144, 0.1);
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s infinite;
        }
         @keyframes pulse-mic {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(22, 163, 175, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(22, 163, 175, 0);
          }
        }
        .animate-pulse-mic {
          animation: pulse-mic 2s infinite;
        }
      `}</style>
    </>
  );
};