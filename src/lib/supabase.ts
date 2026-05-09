import { Expense, NewExpense } from './types';

const STORAGE_KEY = 'expenses_data';

export async function fetchExpenses(): Promise<Expense[]> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (err) {
    console.error('Failed to fetch expenses:', err);
    return [];
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function addExpense(expense: NewExpense): Promise<Expense> {
  const newExpense: Expense = {
    id: generateId(),
    created_at: new Date().toISOString(),
    amount: expense.amount,
    category: expense.category,
    note: expense.note || null,
    user_id: expense.user_id || null,
  };
  
  const expenses = await fetchExpenses();
  const updated = [newExpense, ...expenses];
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
    throw new Error('Storage full or not available');
  }
  
  return newExpense;
}

export async function deleteExpense(id: string): Promise<void> {
  const expenses = await fetchExpenses();
  const updated = expenses.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function getCurrentMonthTotal(expenses: Expense[]): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  return expenses
    .filter(e => new Date(e.created_at) >= startOfMonth)
    .reduce((sum, e) => sum + Number(e.amount), 0);
}

export function groupExpensesByDate(expenses: Expense[]): Record<string, Expense[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const groups: Record<string, Expense[]> = {
    Today: [],
    Yesterday: [],
    Older: [],
  };
  
  expenses.forEach(expense => {
    const date = new Date(expense.created_at);
    date.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) {
      groups.Today.push(expense);
    } else if (date.getTime() === yesterday.getTime()) {
      groups.Yesterday.push(expense);
    } else {
      groups.Older.push(expense);
    }
  });
  
  return groups;
}
