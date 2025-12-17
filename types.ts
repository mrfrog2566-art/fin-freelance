export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string; // ISO String
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isThinking?: boolean;
}

export interface FinancialState {
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  balance: number;
}

export enum AppView {
  CHAT = 'CHAT',
  DASHBOARD = 'DASHBOARD'
}