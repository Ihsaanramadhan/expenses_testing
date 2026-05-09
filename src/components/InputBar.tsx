import { useState } from 'react';
import { Category, CATEGORIES, CATEGORY_COLORS } from '../lib/types';
import styles from './InputBar.module.css';

interface InputBarProps {
  onSave: (amount: number, category: Category) => Promise<void>;
}

function formatNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseNumber(value: string): number {
  return Number(value.replace(/\D/g, '')) || 0;
}

export function InputBar({ onSave }: InputBarProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNumber(e.target.value);
    setAmount(formatted);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !category) {
      setError('Please enter amount and select a category');
      return;
    }
    
    const numAmount = parseNumber(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await onSave(numAmount, category);
      setAmount('');
      setCategory(null);
    } catch (err) {
      setError('Failed to save expense');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <form className={styles.inputBar} onSubmit={handleSubmit}>
      <div className={styles.amountWrapper}>
        <span className={styles.currency}>Rp</span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={amount}
          onChange={handleAmountChange}
          className={styles.amountInput}
        />
      </div>
      
      <div className={styles.categories}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`${styles.pill} ${category === cat ? styles.selected : ''}`}
            style={{
              '--cat-color': CATEGORY_COLORS[cat],
            } as React.CSSProperties}
          >
            {cat}
          </button>
        ))}
      </div>
      
      {error && <span className={styles.error}>{error}</span>}
      
      <button
        type="submit"
        disabled={!amount || !category || loading}
        className={styles.saveButton}
      >
        {loading ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}