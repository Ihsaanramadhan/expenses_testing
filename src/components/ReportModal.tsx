import { useState, useMemo } from 'react';
import { Expense, CATEGORIES, CATEGORY_COLORS } from '../lib/types';
import styles from './ReportModal.module.css';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export function ReportModal({ isOpen, onClose, expenses }: ReportModalProps) {
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [downloading, setDownloading] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const filteredExpenses = expenses.filter((e) => {
    const date = new Date(e.created_at);
    return date >= new Date(startDate) && date <= new Date(endDate + 'T23:59:59');
  });

  const total = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const byCategory: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
  });

  const dailyData = useMemo(() => {
    const days: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      const dateKey = new Date(e.created_at).toISOString().split('T')[0];
      days[dateKey] = (days[dateKey] || 0) + Number(e.amount);
    });
    return Object.entries(days).sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime());
  }, [filteredExpenses]);

  const pieSegments = useMemo(() => {
    const validCategories = CATEGORIES.filter(cat => byCategory[cat] > 0);
    let cumulative = 0;
    return validCategories.map(cat => {
      const percentage = total > 0 ? (byCategory[cat] / total) * 100 : 0;
      const startAngle = cumulative;
      cumulative += percentage;
      return { category: cat, percentage, startAngle, color: CATEGORY_COLORS[cat] };
    });
  }, [byCategory, total]);

  const maxDaily = Math.max(...dailyData.map(d => d[1]), 1);

  if (!isOpen) return null;

  const downloadCSV = (data: Expense[], label: string) => {
    const BOM = '\uFEFF';
    const headers = ['Date', 'Amount', 'Category', 'Note'];
    const rows = data.map((e) => [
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
    a.download = `expenses-${label}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadFiltered = () => {
    if (downloading) return;
    setDownloading(true);
    try {
      downloadCSV(filteredExpenses, `${startDate}-to-${endDate}`);
    } finally {
      setTimeout(() => setDownloading(false), 500);
    }
  };

  const downloadAll = () => {
    if (downloadingAll) return;
    setDownloadingAll(true);
    try {
      const now = new Date();
      downloadCSV(expenses, `all-${now.toISOString().split('T')[0]}`);
    } finally {
      setTimeout(() => setDownloadingAll(false), 500);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <h2>Report</h2>
          <button onClick={onClose} className={styles.closeBtn}>×</button>
        </header>
        
        <div className={styles.dates}>
          <label>
            <span>From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
        </div>
        
        <div className={styles.summary}>
          <div className={styles.totalRow}>
            <span>Total</span>
            <span className={styles.totalAmount}>Rp{total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          
          <div className={styles.categoryBreakdown}>
            {CATEGORIES.map((cat) => byCategory[cat] > 0 && (
              <div key={cat} className={styles.catRow}>
                <span className={styles.catDot} style={{ background: CATEGORY_COLORS[cat] }} />
                <span>{cat}</span>
                <span className={styles.catAmount}>Rp{byCategory[cat].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>
        </div>

        {filteredExpenses.length > 0 && (
          <>
            <div className={styles.chartSection}>
              <h3 className={styles.chartTitle}>Category Distribution</h3>
              <div className={styles.pieChartContainer}>
                <svg viewBox="0 0 100 100" className={styles.pieChart}>
                  {pieSegments.map((seg, i) => {
                    const startRad = (seg.startAngle / 100) * 2 * Math.PI - Math.PI / 2;
                    const endRad = ((seg.startAngle + seg.percentage) / 100) * 2 * Math.PI - Math.PI / 2;
                    const largeArc = seg.percentage > 50 ? 1 : 0;
                    const x1 = 50 + 40 * Math.cos(startRad);
                    const y1 = 50 + 40 * Math.sin(startRad);
                    const x2 = 50 + 40 * Math.cos(endRad);
                    const y2 = 50 + 40 * Math.sin(endRad);
                    return (
                      <path
                        key={i}
                        d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={seg.color}
                      />
                    );
                  })}
                </svg>
                <div className={styles.pieCenter}>
                  <span className={styles.pieTotal}>Rp{total.toLocaleString('en-US')}</span>
                </div>
              </div>
              <div className={styles.pieLegend}>
                {pieSegments.map((seg) => (
                  <div key={seg.category} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ background: seg.color }} />
                    <span>{seg.category}</span>
                    <span className={styles.legendPercent}>{seg.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.chartSection}>
              <h3 className={styles.chartTitle}>Daily Spending</h3>
              <div className={styles.barChart}>
                {dailyData.slice(-14).map(([date, amount], i) => (
                  <div key={i} className={styles.barWrapper}>
                    <div 
                      className={styles.bar} 
                      style={{ height: `${(amount / maxDaily) * 100}%` }}
                    >
                      <span className={styles.barTooltip}>Rp{amount.toLocaleString('en-US')}</span>
                    </div>
                    <span className={styles.barLabel}>
                      {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.chartSection}>
              <h3 className={styles.chartTitle}>Category Comparison</h3>
              <div className={styles.horizontalBarChart}>
                {CATEGORIES.filter(cat => byCategory[cat] > 0).map((cat) => (
                  <div key={cat} className={styles.hBarRow}>
                    <span className={styles.hBarLabel}>{cat}</span>
                    <div className={styles.hBarTrack}>
                      <div 
                        className={styles.hBarFill}
                        style={{ 
                          width: `${total > 0 ? (byCategory[cat] / total) * 100 : 0}%`,
                          background: CATEGORY_COLORS[cat]
                        }}
                      />
                    </div>
                    <span className={styles.hBarValue}>Rp{byCategory[cat].toLocaleString('en-US')}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        
        <div className={styles.downloadButtons}>
          <button onClick={downloadFiltered} className={styles.downloadBtn}>
            {downloading ? 'Downloading...' : 'Download Filtered CSV'}
          </button>
          <button onClick={downloadAll} className={styles.downloadBtnSecondary}>
            {downloadingAll ? 'Downloading...' : 'Download All Data (Excel)'}
          </button>
        </div>
      </div>
    </div>
  );
}
