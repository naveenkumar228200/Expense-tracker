import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import './App.css';

function App() {
  const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Other'];
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [expenses, setExpenses] = useState(() => {
    try {
      const raw = localStorage.getItem('expenses');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Defensive: ensure shape
      return parsed
        .filter(e => e && typeof e === 'object')
        .map(e => ({
          id: e.id ?? Date.now() + Math.random(),
          name: String(e.name ?? ''),
          amount: Number(e.amount ?? 0),
          category: String(e.category ?? ''),
        }))
        .filter(e => e.name && e.category && Number.isFinite(e.amount) && e.amount > 0);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('expenses', JSON.stringify(expenses));
    } catch {
      // ignore write errors
    }
  }, [expenses]);

  function handleAddExpense(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedAmount = parseFloat(amount);
    const trimmedCategory = category.trim();

    if (!trimmedName || !trimmedCategory || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    const newExpense = {
      id: Date.now(),
      name: trimmedName,
      amount: parsedAmount,
      category: trimmedCategory,
    };
    setExpenses(prev => [newExpense, ...prev]);
    setName('');
    setAmount('');
    setCategory('');
  }

  function handleDeleteExpense(id) {
    setExpenses(prev => prev.filter(exp => exp.id !== id));
  }

  const filteredExpenses = useMemo(() => {
    if (filterCategory === 'All') return expenses;
    return expenses.filter(exp => exp.category === filterCategory);
  }, [expenses, filterCategory]);

  const total = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const pieData = useMemo(() => {
    const totalsByCategory = new Map();
    for (const exp of filteredExpenses) {
      const prev = totalsByCategory.get(exp.category) ?? 0;
      totalsByCategory.set(exp.category, prev + exp.amount);
    }
    return Array.from(totalsByCategory.entries())
      .map(([name, value]) => ({ name, value }))
      .filter(d => d.value > 0);
  }, [filteredExpenses]);

  const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#ef4444'];

  return (
    <div className="App">
      <div className="container">
        <h1>Expense Tracker</h1>

        <form className="expense-form" onSubmit={handleAddExpense}>
          <div className="form-row">
            <label>
              Name
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Coffee"
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Amount
              <input
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="e.g. 3.50"
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Category
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="" disabled>Choose category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-actions">
            <button type="submit">Add Expense</button>
          </div>
        </form>

        <div className="filters">
          <label>
            Filter
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              <option value="All">All</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="summary">
          <span>Total:</span>
          <strong>${total.toFixed(2)}</strong>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Expenses by Category</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie dataKey="value" data={pieData} nameKey="name" innerRadius={50} outerRadius={90} stroke="#fff" strokeWidth={1}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                <Legend verticalAlign="bottom" height={24} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <ul className="expense-list">
          {filteredExpenses.length === 0 && (
            <li className="empty">No expenses yet</li>
          )}
          {filteredExpenses.map(exp => (
            <li key={exp.id} className="expense-item">
              <div className="expense-main">
                <div className="expense-name">{exp.name}</div>
                <div className="expense-meta">
                  <span className="expense-category">{exp.category}</span>
                  <span className="expense-amount">${exp.amount.toFixed(2)}</span>
                </div>
              </div>
              <button className="delete-btn" onClick={() => handleDeleteExpense(exp.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
