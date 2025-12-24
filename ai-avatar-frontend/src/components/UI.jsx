import { useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';
import { FinancialDashboard } from './FinancialDashboard';

export const UI = ({ hidden, ...props }) => {
  const input = useRef();
  const { chat, loading, cameraZoomed, setCameraZoomed, message, financialContext, updateFinancialContext } = useChat();
  const [showDashboard, setShowDashboard] = useState(false);

  const sendMessage = () => {
    const text = input.current.value;
    console.log('[UI] sendMessage called:', { text, loading, message });
    if (!loading && !message) {
      chat(text);
      input.current.value = '';
    }
  };

  const handleQuickAction = (action) => {
    const messages = {
      analyze: "Can you analyze my current spending and suggest improvements?",
      invest: "I want to learn about investment options suitable for beginners.",
      save: "What are some effective strategies to increase my savings?",
      goals: "Help me create a financial goal and a plan to achieve it."
    };
    
    if (messages[action]) {
      chat(messages[action]);
    }
  };

  if (hidden) {
    console.log('[UI] Hidden prop is true, returning null');
    return null;
  }

  console.log('[UI] Rendering UI with:', { loading, message, hidden, showDashboard });

  return (
    <>
      <div className="fixed top-0 left-0 right-0 bottom-0 z-10 flex justify-between p-4 flex-col pointer-events-none">
        {/* Header */}
        <div className="flex justify-between items-start w-full">
          <div className="backdrop-blur-md bg-gradient-to-r from-blue-900/80 to-blue-800/80 p-4 rounded-lg shadow-lg pointer-events-auto">
            <h1 className="font-black text-xl text-white flex items-center gap-2">
               ByteBill Financial Advisor
            </h1>
            <p className="text-blue-100">Your AI-powered financial companion</p>
          </div>
          
          {/* Dashboard Toggle */}
          {/* <button
            type="button"
            onClick={() => setShowDashboard(!showDashboard)}
            className="pointer-events-auto bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-4 py-3 rounded-lg font-medium shadow-lg transition flex items-center gap-2"
          >
            <span></span>
            <span>{showDashboard ? 'Hide' : 'Show'} Dashboard</span>
          </button> */}
        </div>

        {/* Financial Dashboard Overlay */}
        {showDashboard && (
          <div className="absolute top-20 right-4 w-[500px] h-[600px] pointer-events-auto">
            <div className="backdrop-blur-md bg-slate-900/95 rounded-lg shadow-2xl overflow-hidden">
              <FinancialDashboard 
                userData={financialContext}
                onAnalyzeClick={handleQuickAction}
              />
            </div>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="w-full flex flex-col items-end justify-center gap-4">
          <button
            type="button"
            onClick={() => setCameraZoomed(!cameraZoomed)}
            className="pointer-events-auto bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-md shadow-lg transition"
          >
            {cameraZoomed ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Chat Input */}
        <div className="flex flex-col gap-3 pointer-events-auto max-w-screen-md w-full mx-auto">
          {/* Quick Action Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleQuickAction('analyze')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 px-3 rounded-md text-sm font-medium transition"
            >
              Analyze
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('invest')}
              className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white py-2 px-3 rounded-md text-sm font-medium transition"
            >
              Invest
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('save')}
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-2 px-3 rounded-md text-sm font-medium transition"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => handleQuickAction('goals')}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-2 px-3 rounded-md text-sm font-medium transition"
            >
              Goals
            </button>
          </div>

          {/* Message Input */}
          <div className="flex items-center gap-2">
            <input
              className="w-full placeholder:text-gray-600 placeholder:italic p-4 rounded-md bg-white/90 backdrop-blur-md shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ask about budgeting, investments, savings..."
              ref={input}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sendMessage();
                }
              }}
            />
            <button
              disabled={loading || message}
              onClick={sendMessage}
              className={`bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white p-4 px-10 font-semibold uppercase rounded-md shadow-lg transition ${
                loading || message ? 'cursor-not-allowed opacity-50' : ''
              }`}
            >
              {loading ? 'Thinking...' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
