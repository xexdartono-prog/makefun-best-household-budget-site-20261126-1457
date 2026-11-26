// State and arithmetic for HearthLedger: loading, saving, formatting and
// every total the pages show, so each view reads the same numbers.

import { CATEGORIES, seedState } from './data.js';

const STORAGE_KEY = 'hearthledger-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (err) {
    // A damaged save falls back to the seed figures below.
  }
  return seedState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage can be unavailable (private mode); the site still works.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Nothing to clear if storage is unavailable.
  }
  return seedState();
}

export function allCategories(state) {
  return CATEGORIES.concat(state.customCategories || []);
}

export function categoryById(state, id) {
  return allCategories(state).find((c) => c.id === id) || { id, name: id, color: '#9c8a6d' };
}

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const text = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return sign + '$' + text;
}

export function moneyShort(amount) {
  if (Math.abs(amount) >= 1000) return '$' + Math.round(amount).toLocaleString('en-US');
  return money(amount);
}

export function prettyDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function monthTransactions(state, monthId) {
  return state.transactions
    .filter((t) => t.date.startsWith(monthId))
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(state, monthId) {
  let income = 0;
  let spending = 0;
  let saved = 0;
  for (const t of state.transactions) {
    if (!t.date.startsWith(monthId)) continue;
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'savings') saved += t.amount;
    else spending += t.amount;
  }
  return { income, spending, saved, left: income - spending - saved };
}

export function categorySpent(state, monthId, categoryId) {
  let total = 0;
  for (const t of state.transactions) {
    if (!t.date.startsWith(monthId) || t.category !== categoryId) continue;
    if (t.type === 'expense' || t.type === 'savings') total += t.amount;
  }
  return total;
}

export function budgetRows(state, monthId) {
  return allCategories(state).map((cat) => {
    const budget = Number(state.budgets[cat.id] || 0);
    const spent = categorySpent(state, monthId, cat.id);
    return { cat, budget, spent, left: budget - spent, pct: budget > 0 ? spent / budget : 0 };
  });
}

export function upcomingBills(state) {
  return state.bills
    .filter((b) => !b.paid)
    .slice()
    .sort((a, b) => (a.due < b.due ? -1 : 1));
}

export function trendSeries(state) {
  const rows = (state.history || []).map((h) => ({ month: h.month, income: h.income, spending: h.spending, saved: h.saved }));
  for (const monthId of ['2026-10', '2026-11']) {
    const t = monthTotals(state, monthId);
    rows.push({ month: monthId, income: t.income, spending: t.spending, saved: t.saved });
  }
  return rows;
}

export function monthInsights(state, monthId) {
  const totals = monthTotals(state, monthId);
  const rows = budgetRows(state, monthId);
  const insights = [];
  const over = rows.filter((r) => r.budget > 0 && r.spent > r.budget);
  for (const r of over) {
    insights.push(r.cat.name + ' is ' + money(r.spent - r.budget) + ' over its ' + moneyShort(r.budget) + ' budget.');
  }
  const near = rows.filter((r) => r.budget > 0 && r.spent <= r.budget && r.pct >= 0.85);
  for (const r of near) {
    insights.push(r.cat.name + ' has ' + money(r.left) + ' left of ' + moneyShort(r.budget) + ' — close to the limit.');
  }
  if (totals.income > 0) {
    const rate = Math.round((totals.saved / totals.income) * 100);
    insights.push('You have saved ' + money(totals.saved) + ' this month, ' + rate + '% of income.');
  }
  const bills = upcomingBills(state);
  if (bills.length > 0) {
    const sum = bills.reduce((acc, b) => acc + b.amount, 0);
    insights.push(bills.length + ' bills totalling ' + money(sum) + ' are still to pay; the next is ' + bills[0].name + ' on ' + prettyDate(bills[0].due) + '.');
  }
  return insights;
}
