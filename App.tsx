import React, { useState, useEffect, useRef } from 'react';
import { Message, Transaction, SavingsGoal, AppView } from './types';
import { INITIAL_GREETING } from './constants';
import { initializeGeminiChat, sendMessageToGemini } from './services/geminiService';
import { FinancialCharts } from './components/FinancialCharts';
import { TransactionList } from './components/TransactionList';
import { Send, Menu, PieChart as ChartIcon, MessageSquare, Wallet, PiggyBank } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// Mock UUID if package not available in env, but ideally use crypto.randomUUID
const generateId = () => window.crypto.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(7);

const App: React.FC = () => {
  // State
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'model', content: INITIAL_GREETING, timestamp: Date.now() }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('savingsGoals');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Mobile View Toggle
  const [activeView, setActiveView] = useState<AppView>(AppView.CHAT);

  // Gemini Chat Instance
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('savingsGoals', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    // Initialize Chat
    chatRef.current = initializeGeminiChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Calculations
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Tool Handlers
  const toolHandlers = {
    addTransaction: (data: { type: string; amount: number; category: string; description?: string }) => {
      const newTransaction: Transaction = {
        id: generateId(),
        date: new Date().toISOString(),
        type: data.type as 'income' | 'expense',
        amount: data.amount,
        category: data.category,
        description: data.description || '',
      };
      setTransactions(prev => [...prev, newTransaction]);
    },
    addSavingsGoal: (data: { name: string; targetAmount: number }) => {
      const newGoal: SavingsGoal = {
        id: generateId(),
        name: data.name,
        targetAmount: data.targetAmount,
        currentAmount: 0 // Default starting at 0
      };
      setSavingsGoals(prev => [...prev, newGoal]);
    },
    getFinancialSummary: () => {
      return {
        balance,
        incomeTotal: totalIncome,
        expenseTotal: totalExpense,
      };
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    if (chatRef.current) {
      const responseText = await sendMessageToGemini(chatRef.current, userMsg.content, toolHandlers);
      
      const botMsg: Message = {
        id: generateId(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    }
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden relative">
      
      {/* --- Sidebar / Desktop Dashboard (Hidden on mobile unless toggled?) --- 
          Actually, for a "Chatbot App", usually Chat is main. 
          We will use a split layout for desktop and tabs for mobile.
      */}

      {/* Main Content Area */}
      <div className="flex w-full max-w-7xl mx-auto h-full shadow-2xl bg-white overflow-hidden rounded-none md:rounded-2xl md:my-4 md:h-[calc(100vh-2rem)] border border-slate-200">
        
        {/* Left Panel: Chat Interface */}
        <div className={`flex flex-col w-full md:w-3/5 lg:w-2/3 h-full transition-transform duration-300 ${activeView === AppView.CHAT ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} absolute md:relative z-10 bg-white`}>
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white z-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-md">
                <Wallet size={20} />
              </div>
              <div>
                <h1 className="font-bold text-slate-800">FinFreelance AI</h1>
                <p className="text-xs text-slate-500">เพื่อนคู่คิดการเงินของคุณ</p>
              </div>
            </div>
            {/* Mobile Toggle */}
            <button 
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-full"
              onClick={() => setActiveView(AppView.DASHBOARD)}
            >
              <ChartIcon size={24} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 scrollbar-hide">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[85%] md:max-w-[75%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none flex items-center gap-1 shadow-sm">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100">
            <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-full border border-slate-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="พิมพ์รายการ (เช่น รับเงิน 5000 จากลูกค้า A...)"
                className="flex-1 bg-transparent border-none focus:ring-0 px-3 text-sm text-slate-800 placeholder-slate-400"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Dashboard (Desktop) / Overlay (Mobile) */}
        <div className={`flex flex-col w-full md:w-2/5 lg:w-1/3 h-full bg-slate-50 border-l border-slate-200 absolute md:relative top-0 left-0 z-20 md:z-auto transition-transform duration-300 ${activeView === AppView.DASHBOARD ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>
          
          {/* Dashboard Header Mobile */}
          <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
            <h2 className="font-bold text-slate-800">ภาพรวมการเงิน</h2>
            <button onClick={() => setActiveView(AppView.CHAT)} className="p-2 text-slate-500">
              <MessageSquare size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-hide">
            
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
              <p className="text-indigo-100 text-sm mb-1 font-medium">เงินคงเหลือสุทธิ</p>
              <h2 className="text-3xl font-bold tracking-tight">฿{balance.toLocaleString()}</h2>
              <div className="mt-4 flex justify-between items-center text-xs text-indigo-100 border-t border-indigo-500/30 pt-4">
                <div className="flex flex-col">
                  <span>รายรับเดือนนี้</span>
                  <span className="text-white font-semibold text-sm">+฿{totalIncome.toLocaleString()}</span>
                </div>
                <div className="h-8 w-[1px] bg-indigo-500/50"></div>
                <div className="flex flex-col text-right">
                  <span>รายจ่ายเดือนนี้</span>
                  <span className="text-white font-semibold text-sm">-฿{totalExpense.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Savings Goals */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <PiggyBank size={18} className="text-pink-500" />
                <h3 className="font-bold text-slate-700">เป้าหมายการออม</h3>
              </div>
              {savingsGoals.length === 0 ? (
                <div className="bg-white p-4 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-sm">
                  ยังไม่มีเป้าหมาย บอกผมให้ช่วยตั้งได้นะ
                </div>
              ) : (
                <div className="space-y-3">
                  {savingsGoals.map(goal => (
                    <div key={goal.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                       <div className="flex justify-between text-sm mb-2">
                         <span className="font-medium text-slate-700">{goal.name}</span>
                         <span className="text-slate-500">{goal.currentAmount}/{goal.targetAmount}</span>
                       </div>
                       <div className="w-full bg-slate-100 rounded-full h-2">
                         <div 
                            className="bg-pink-500 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }}
                         ></div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Charts */}
            <div>
               <div className="flex items-center gap-2 mb-3">
                <ChartIcon size={18} className="text-indigo-500" />
                <h3 className="font-bold text-slate-700">สถิติ</h3>
              </div>
              <FinancialCharts transactions={transactions} />
            </div>

            {/* Recent Transactions */}
            <div>
              <h3 className="font-bold text-slate-700 mb-3">รายการล่าสุด</h3>
              <TransactionList transactions={transactions.slice(-5)} />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;