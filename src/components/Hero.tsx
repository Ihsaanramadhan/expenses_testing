import { Expense, CATEGORY_COLORS } from '../lib/types';
import styles from './Hero.module.css';

interface HeroProps {
  expenses: Expense[];
}

function getCategoryBreakdown(expenses: Expense[]) {
  const breakdown: Record<string, number> = {};
  
  expenses.forEach(expense => {
    const category = expense.category;
    breakdown[category] = (breakdown[category] || 0) + Number(expense.amount);
  });
  
  return breakdown;
}

export function Hero({ expenses }: HeroProps) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthExpenses = expenses.filter(e => new Date(e.created_at) >= monthStart);
  const total = currentMonthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const count = currentMonthExpenses.length;
  const categoryBreakdown = getCategoryBreakdown(currentMonthExpenses);
  
  const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  const categories = Object.keys(categoryBreakdown);
  const maxAmount = Math.max(...Object.values(categoryBreakdown), 0);

  const downloadMonthCSV = () => {
    const BOM = '\uFEFF';
    const headers = ['Date', 'Amount', 'Category', 'Note'];
    const rows = currentMonthExpenses.map((e) => [
      new Date(e.created_at).toLocaleDateString('id-ID'),
      e.amount,
      e.category,
      e.note || '',
    ]);

    const escape = (v: string) => {
      if (v.includes(';') || v.includes('"') || v.includes('\n')) {
        return `"${v.replace(/"/g, '""')}"`;
      }
      return v;
    };

    const csvContent = [headers, ...rows]
      .map((row) => row.map((c) => escape(String(c))).join(';'))
      .join('\r\n');

    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${monthYear.replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className={styles.hero}>
      <span className={styles.label}>{monthYear}</span>
      <span className={styles.total}>
        Rp{total.toLocaleString('id-ID')}
      </span>
      <span className={styles.count}>
        {count} expense{count !== 1 ? 's' : ''} this month
      </span>
      
      {categories.length > 0 && (
        <div className={styles.chart}>
          <div className={styles.chartTitle}>Expenses by Category</div>
          <div className={styles.chartBars}>
            {categories.map(category => {
              const amount = categoryBreakdown[category];
              const percentage = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
              
              return (
                <div key={category} className={styles.chartRow}>
                  <span className={styles.chartLabel}>{category}</span>
                  <div className={styles.chartBarContainer}>
                    <div 
                      className={styles.chartBar}
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]
                      }}
                    />
                  </div>
                  <span className={styles.chartValue}>
                    Rp{amount.toLocaleString('id-ID')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button onClick={downloadMonthCSV} className={styles.exportBtn}>
        Export Month Data
      </button>
    </section>
  );
}
