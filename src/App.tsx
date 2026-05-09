import { useState, useEffect } from 'react';
import { fetchExpenses, addExpense, deleteExpense } from './lib/supabase';
import { Expense, Category } from './lib/types';
import { Hero } from './components/Hero';
import { InputBar } from './components/InputBar';
import { ExpenseList } from './components/ExpenseList';
import { ReportModal } from './components/ReportModal';
import styles from './App.module.css';

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    loadExpenses();
  }, []);

  async function loadExpenses() {
    try {
      const data = await fetchExpenses();
      setExpenses(data);
    } catch (err) {
      setError('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(amount: number, category: Category) {
    const newExpense = await addExpense({ amount, category });
    setExpenses((prev) => [newExpense, ...prev]);
  }

  async function handleDelete(id: string) {
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError('Failed to delete expense');
    }
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <h1>Expense Tracker</h1>
        <button 
          onClick={() => setShowReport(true)} 
          className={styles.reportBtn}
          aria-label="Open report"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>
      </header>
      
      <Hero expenses={expenses} />
      
      <InputBar onSave={handleSave} />
      
      {loading ? (
        <div className={styles.loading}>Loading...</div>
      ) : error ? (
        <div className={styles.error}>
          <p>{error}</p>
          <button onClick={loadExpenses}>Retry</button>
        </div>
      ) : (
        <ExpenseList expenses={expenses} onDelete={handleDelete} />
      )}
      
      <ReportModal 
        isOpen={showReport} 
        onClose={() => setShowReport(false)} 
        expenses={expenses} 
      />
    </main>
  );
}