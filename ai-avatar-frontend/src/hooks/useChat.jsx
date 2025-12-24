import { createContext, useContext, useEffect, useState } from "react";

const backendUrl = "http://localhost:3000";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState();
  const [loading, setLoading] = useState(false);
  const [cameraZoomed, setCameraZoomed] = useState(true);
  const [financialContext, setFinancialContext] = useState({
    income: 0,
    savings: 0,
    expenses: [],
    literacyLevel: 'intermediate',
    goals: [],
    risks: []
  });

  const chat = async (message, additionalContext = {}) => {
    console.log('[useChat] chat() called with:', message);
    console.log('[useChat] Current messages queue:', messages.length);
    setLoading(true);
    try {
      const data = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          message,
          context: {
            ...financialContext,
            ...additionalContext
          }
        }),
      });
      const resp = (await data.json()).messages;
      console.log('[useChat] Response received:', resp.length, 'messages');
      setMessages((messages) => [...messages, ...resp]);
    } catch (error) {
      console.error('Chat error:', error);
    }
    setLoading(false);
  };

  const updateFinancialContext = (newContext) => {
    setFinancialContext(prev => ({ ...prev, ...newContext }));
  };

  const onMessagePlayed = () => {
    console.log('[useChat] onMessagePlayed() - removing first message from queue');
    setMessages((messages) => {
      console.log('[useChat] Messages before slice:', messages.length);
      const newMessages = messages.slice(1);
      console.log('[useChat] Messages after slice:', newMessages.length);
      return newMessages;
    });
  };

  useEffect(() => {
    console.log('[useChat] Messages queue changed:', messages.length);
    if (messages.length > 0) {
      console.log('[useChat] Setting current message:', messages[0]);
      setMessage(messages[0]);
    } else {
      console.log('[useChat] No messages, clearing current message');
      setMessage(null);
    }
  }, [messages]);

  return (
    <ChatContext.Provider
      value={{
        chat,
        message,
        onMessagePlayed,
        loading,
        cameraZoomed,
        setCameraZoomed,
        financialContext,
        updateFinancialContext,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
