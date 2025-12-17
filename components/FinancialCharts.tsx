import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Transaction } from '../types';

interface FinancialChartsProps {
  transactions: Transaction[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
const EXPENSE_COLOR = '#EF4444'; // Red-500
const INCOME_COLOR = '#10B981'; // Emerald-500

export const FinancialCharts: React.FC<FinancialChartsProps> = ({ transactions }) => {
  // Process Data for Bar Chart (Income vs Expense)
  const summaryData = [
    {
      name: 'รายรับ',
      amount: transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
      fill: INCOME_COLOR
    },
    {
      name: 'รายจ่าย',
      amount: transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
      fill: EXPENSE_COLOR
    }
  ];

  // Process Data for Pie Chart (Expense Categories)
  const expenseCategories = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expenseCategories).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 mb-4">ภาพรวมรายรับ-รายจ่าย</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summaryData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={50} tick={{fontSize: 12}} />
              <Tooltip 
                formatter={(value: number) => `฿${value.toLocaleString()}`}
                cursor={{fill: 'transparent'}}
              />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={30}>
                {summaryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 mb-2">สัดส่วนรายจ่าย</h3>
        {pieData.length > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `฿${value.toLocaleString()}`} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-slate-400 text-sm">
            ยังไม่มีข้อมูลรายจ่าย
          </div>
        )}
      </div>
    </div>
  );
};