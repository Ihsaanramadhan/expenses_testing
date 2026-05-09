export type Category = 'Food' | 'Shopping' | 'Bills' | 'Transport' | 'Playing' | 'Saving' | 'Other';

export interface Expense {
  id: string;
  created_at: string;
  amount: number;
  category: Category;
  note: string | null;
  user_id: string | null;
}

export interface NewExpense {
  amount: number;
  category: Category;
  note?: string;
  user_id?: string;
}

export const CATEGORIES: Category[] = ['Food', 'Shopping', 'Bills', 'Transport', 'Playing', 'Saving', 'Other'];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#f59e0b',
  Shopping: '#8b5cf6',
  Bills: '#ef4444',
  Transport: '#3b82f6',
  Playing: '#ec4899',
  Saving: '#10b981',
  Other: '#6b7280',
};