import React from 'react';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownLeft, Clock } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => {
  const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sorted.length === 0) {
    return <div className="text-center py-8 text-slate-400 text-sm">ยังไม่มีรายการล่าสุด</div>;
  }

  return (
    <div className="space-y-3">
      {sorted.map((t) => (
        <div key={t.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
              {t.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
            </div>
            <div>
              <p className="font-medium text-sm text-slate-800">{t.description || t.category}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock size={10} />
                {new Date(t.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} • {t.category}
              </p>
            </div>
          </div>
          <span className={`font-semibold text-sm ${t.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
            {t.type === 'income' ? '+' : '-'}฿{t.amount.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};