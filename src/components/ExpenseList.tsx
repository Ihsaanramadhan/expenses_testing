import { Expense, CATEGORY_COLORS } from '../lib/types';
import { groupExpensesByDate } from '../lib/supabase';
import styles from './ExpenseList.module.css';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const groups = groupExpensesByDate(expenses);
  
  if (expenses.length === 0) {
    return (
      <section className={styles.empty}>
        <p>No expenses yet</p>
        <p className={styles.hint}>Add your first expense above</p>
      </section>
    );
  }
  
  return (
    <section className={styles.list}>
      {Object.entries(groups).map(([groupName, items]) => {
        if (items.length === 0) return null;
        
        return (
          <div key={groupName} className={styles.group}>
            <h3 className={styles.groupTitle}>{groupName}</h3>
            {items.map((expense) => (
              <div key={expense.id} className={styles.item}>
                <div
                  className={styles.categoryDot}
                  style={{ background: CATEGORY_COLORS[expense.category] }}
                />
                <div className={styles.info}>
                  <span
                    className={styles.amount}
                    style={{ color: CATEGORY_COLORS[expense.category] }}
                  >
                    Rp{Number(expense.amount).toLocaleString('id-ID')}
                  </span>
                  <span className={styles.category}>{expense.category}</span>
                  {expense.note && (
                    <span className={styles.note}>{expense.note}</span>
                  )}
                </div>
                <button
                  onClick={() => onDelete(expense.id)}
                  className={styles.deleteBtn}
                  aria-label="Delete expense"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}