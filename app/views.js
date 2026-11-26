// Page views for HearthLedger. Each function returns the HTML for one
// section; app.js wires the controls after the HTML lands in the page.

import {
  allCategories, budgetRows, categoryById, escapeHtml, money, moneyShort,
  monthInsights, monthTotals, monthTransactions, prettyDate, trendSeries, upcomingBills,
} from './state.js';
import { donutChart, trendChart } from './charts.js';
import { MONTHS } from './data.js';

export const PAGE_META = {
  overview: ['Overview', 'Your household money at a glance.'],
  budget: ['Monthly Budget', 'Planned spending for every category, against what is actually spent.'],
  transactions: ['Transactions', 'Every payment in and out — add, edit, search and filter.'],
  goals: ['Savings Goals', 'What the household is saving towards, and how close each goal is.'],
  bills: ['Bills & Payments', 'What is due, when it is due, and what has already been paid.'],
  reports: ['Reports', 'Where the money went, and how this month compares.'],
  household: ['Household', 'Who shares this budget, and the settings behind it.'],
};

function barClass(pct) {
  if (pct > 1) return 'bar over';
  if (pct >= 0.85) return 'bar near';
  return 'bar';
}

function categoryBarRow(row) {
  const pctText = row.budget > 0 ? Math.round(row.pct * 100) + '%' : '—';
  const overText = row.left < 0 ? ' <span class="over">' + money(-row.left) + ' over</span>' : '';
  return '<div class="cat-row"><div class="cat-head"><span class="cat-name">'
    + '<span class="swatch" style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:7px;background:' + row.cat.color + '"></span>'
    + escapeHtml(row.cat.name) + '</span>'
    + '<span class="cat-figs">' + money(row.spent) + ' of ' + moneyShort(row.budget) + ' · ' + pctText + overText + '</span></div>'
    + '<div class="' + barClass(row.pct) + '"><span style="width:' + Math.min(100, row.pct * 100).toFixed(1) + '%"></span></div></div>';
}

function txRow(state, t) {
  const cat = categoryById(state, t.category);
  const amount = t.type === 'income'
    ? '<span class="amount-in">+' + money(t.amount) + '</span>'
    : '<span class="amount-out">-' + money(t.amount) + '</span>';
  const kind = t.type === 'savings' ? ' <span class="pill">saved</span>' : '';
  return '<tr><td>' + prettyDate(t.date) + '</td><td>' + escapeHtml(t.description) + kind
    + '<span class="sub" style="display:block;color:var(--muted);font-size:13px">' + escapeHtml(cat.name) + ' · ' + escapeHtml(t.who || '') + '</span></td>'
    + '<td class="num">' + amount + '</td>'
    + '<td class="row-actions"><button class="btn btn-small" type="button" data-action="edit-tx" data-id="' + t.id + '">Edit</button>'
    + '<button class="btn btn-small btn-danger" type="button" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td></tr>';
}

export function overviewView(state, monthId) {
  const totals = monthTotals(state, monthId);
  const rows = budgetRows(state, monthId).filter((r) => r.budget > 0);
  const topRows = rows.slice().sort((a, b) => b.spent - a.spent).slice(0, 6);
  const recent = monthTransactions(state, monthId).slice(0, 6);
  const bills = upcomingBills(state).slice(0, 4);
  const goals = state.goals.slice(0, 3);
  const savingsRate = totals.income > 0 ? Math.round((totals.saved / totals.income) * 100) : 0;
  const planned = rows.reduce((acc, r) => acc + r.budget, 0);
  const insights = monthInsights(state, monthId);
  let html = '<section class="grid-stats">'
    + '<div class="card"><p class="stat-label">Income</p><p class="stat-value">' + moneyShort(totals.income) + '</p><p class="stat-note">Salaries and other money in</p></div>'
    + '<div class="card accent-terra"><p class="stat-label">Spent so far</p><p class="stat-value">' + moneyShort(totals.spending) + '</p><p class="stat-note">of <strong>' + moneyShort(planned) + '</strong> planned</p></div>'
    + '<div class="card accent-gold"><p class="stat-label">Saved</p><p class="stat-value">' + moneyShort(totals.saved) + '</p><p class="stat-note"><strong>' + savingsRate + '%</strong> of income put aside</p></div>'
    + '<div class="card"><p class="stat-label">Money left</p><p class="stat-value">' + moneyShort(totals.left) + '</p><p class="stat-note">After spending and savings</p></div>'
    + '</section>';
  if (insights.length > 0) {
    html += '<section class="insight"><h3>Worth knowing</h3><p>' + escapeHtml(insights[0]) + '</p></section>';
  }
  html += '<section class="grid-2"><div class="card"><div class="section-head"><div><h2>Budget by category</h2>'
    + '<p class="hint">The biggest categories this month. Full detail is on the <a href="#/budget">Monthly Budget</a> page.</p></div></div>'
    + topRows.map(categoryBarRow).join('') + '</div>';
  html += '<div class="card"><div class="section-head"><div><h2>Recent transactions</h2>'
    + '<p class="hint">Latest money in and out. See all on the <a href="#/transactions">Transactions</a> page.</p></div></div>'
    + '<ul class="mini-list">' + recent.map((t) => '<li><span>' + escapeHtml(t.description)
      + '<span class="sub">' + prettyDate(t.date) + ' · ' + escapeHtml(categoryById(state, t.category).name) + '</span></span>'
      + '<span class="' + (t.type === 'income' ? 'amount-in' : 'amount-out') + '">' + (t.type === 'income' ? '+' : '-') + money(t.amount) + '</span></li>').join('')
    + '</ul></div></section>';
  html += '<section class="grid-2"><div class="card"><div class="section-head"><div><h2>Coming up</h2>'
    + '<p class="hint">Bills still to pay. Manage them on the <a href="#/bills">Bills &amp; Payments</a> page.</p></div></div>'
    + (bills.length ? '<ul class="mini-list">' + bills.map((b) => '<li><span>' + escapeHtml(b.name)
      + '<span class="sub">Due ' + prettyDate(b.due) + (b.autopay ? ' · autopay' : '') + '</span></span><span>' + money(b.amount) + '</span></li>').join('') + '</ul>'
      : '<p class="empty-note">No bills outstanding.</p>') + '</div>';
  html += '<div class="card"><div class="section-head"><div><h2>Savings goals</h2>'
    + '<p class="hint">Progress towards each goal. Add to them on the <a href="#/goals">Savings Goals</a> page.</p></div></div>'
    + goals.map((g) => {
      const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
      return '<div class="cat-row"><div class="cat-head"><span class="cat-name">' + escapeHtml(g.name) + '</span>'
        + '<span class="cat-figs">' + moneyShort(g.saved) + ' of ' + moneyShort(g.target) + '</span></div>'
        + '<div class="bar terra"><span style="width:' + pct.toFixed(1) + '%"></span></div></div>';
    }).join('') + '</div></section>';
  return html;
}

export function budgetView(state, monthId) {
  const totals = monthTotals(state, monthId);
  const rows = budgetRows(state, monthId);
  const planned = rows.reduce((acc, r) => acc + r.budget, 0);
  const spentPlanned = rows.reduce((acc, r) => acc + r.spent, 0);
  let html = '<section class="grid-stats">'
    + '<div class="card"><p class="stat-label">Total planned</p><p class="stat-value">' + moneyShort(planned) + '</p><p class="stat-note">Across ' + rows.length + ' categories</p></div>'
    + '<div class="card accent-terra"><p class="stat-label">Spent against plan</p><p class="stat-value">' + moneyShort(spentPlanned) + '</p><p class="stat-note">Including savings transfers</p></div>'
    + '<div class="card accent-gold"><p class="stat-label">Plan left</p><p class="stat-value">' + moneyShort(planned - spentPlanned) + '</p><p class="stat-note">Budget still unspent</p></div>'
    + '<div class="card"><p class="stat-label">Income</p><p class="stat-value">' + moneyShort(totals.income) + '</p><p class="stat-note">Plan uses <strong>' + (totals.income > 0 ? Math.round((planned / totals.income) * 100) : 0) + '%</strong> of it</p></div>'
    + '</section>';
  html += '<section class="card"><div class="section-head"><div><h2>Category budgets</h2>'
    + '<p class="hint">Type a new monthly amount for any category and it saves straight away. Bars turn gold near the limit and red over it.</p></div>'
    + '<button class="btn" type="button" data-action="add-category">+ Add category</button></div>';
  html += rows.map((r) => {
    const status = r.left < 0 ? '<span class="pill bad">' + money(-r.left) + ' over</span>'
      : r.pct >= 0.85 && r.budget > 0 ? '<span class="pill warn">' + money(r.left) + ' left</span>'
        : '<span class="pill">' + money(r.left) + ' left</span>';
    return '<div class="cat-row"><div class="cat-head"><span class="cat-name">'
      + '<span style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:7px;background:' + r.cat.color + '"></span>'
      + escapeHtml(r.cat.name) + ' ' + status + '</span>'
      + '<span class="budget-edit"><span class="inline-note">Spent ' + money(r.spent) + ' of $</span>'
      + '<input type="number" min="0" step="1" value="' + r.budget + '" data-budget-for="' + r.cat.id + '" aria-label="Monthly budget for ' + escapeHtml(r.cat.name) + '"></span></div>'
      + '<div class="' + barClass(r.pct) + '"><span style="width:' + Math.min(100, r.pct * 100).toFixed(1) + '%"></span></div></div>';
  }).join('');
  html += '<p class="inline-note" style="margin-top:14px">Tip: a common household rule is roughly 50% of income for needs (housing, groceries, utilities), 30% for wants, and 20% for savings. Adjust the figures above until the split feels right for your household.</p></section>';
  return html;
}

export function transactionsView(state, monthId, ui) {
  const all = monthTransactions(state, monthId);
  const q = (ui.search || '').toLowerCase();
  const filtered = all.filter((t) => {
    if (ui.type && ui.type !== 'all' && t.type !== ui.type) return false;
    if (ui.category && ui.category !== 'all' && t.category !== ui.category) return false;
    if (q && !(t.description + ' ' + (t.who || '')).toLowerCase().includes(q)) return false;
    return true;
  });
  const totals = monthTotals(state, monthId);
  const catOptions = '<option value="all">All categories</option>' + allCategories(state).map((c) =>
    '<option value="' + c.id + '"' + (ui.category === c.id ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>').join('');
  let html = '<section class="card"><div class="section-head"><div><h2>All transactions</h2>'
    + '<p class="hint">' + filtered.length + ' of ' + all.length + ' shown · income ' + money(totals.income)
    + ' · spending ' + money(totals.spending) + ' · saved ' + money(totals.saved) + '</p></div>'
    + '<button class="btn btn-primary" type="button" data-action="add-tx">+ Add transaction</button></div>';
  html += '<div class="toolbar"><input class="grow" type="search" id="tx-search" placeholder="Search descriptions or people…" value="' + escapeHtml(ui.search || '') + '" aria-label="Search transactions">'
    + '<select id="tx-type" aria-label="Filter by type"><option value="all">All types</option>'
    + '<option value="expense"' + (ui.type === 'expense' ? ' selected' : '') + '>Spending</option>'
    + '<option value="income"' + (ui.type === 'income' ? ' selected' : '') + '>Income</option>'
    + '<option value="savings"' + (ui.type === 'savings' ? ' selected' : '') + '>Savings</option></select>'
    + '<select id="tx-category" aria-label="Filter by category">' + catOptions + '</select></div>';
  if (filtered.length === 0) {
    html += '<p class="empty-note">No transactions match. Clear the search or add one with the button above.</p>';
  } else {
    html += '<table><thead><tr><th>Date</th><th>Description</th><th class="num">Amount</th><th></th></tr></thead><tbody>'
      + filtered.map((t) => txRow(state, t)).join('') + '</tbody></table>';
  }
  html += '<p class="inline-note" style="margin-top:14px">Amounts with a green + are money in. Everything else is money out; “saved” marks transfers into savings, which count towards the savings budget rather than spending.</p></section>';
  return html;
}

export function goalsView(state) {
  const totalTarget = state.goals.reduce((acc, g) => acc + g.target, 0);
  const totalSaved = state.goals.reduce((acc, g) => acc + g.saved, 0);
  let html = '<section class="grid-stats">'
    + '<div class="card"><p class="stat-label">Goals</p><p class="stat-value">' + state.goals.length + '</p><p class="stat-note">Active savings goals</p></div>'
    + '<div class="card accent-gold"><p class="stat-label">Saved so far</p><p class="stat-value">' + moneyShort(totalSaved) + '</p><p class="stat-note">Across every goal</p></div>'
    + '<div class="card accent-terra"><p class="stat-label">Still to save</p><p class="stat-value">' + moneyShort(totalTarget - totalSaved) + '</p><p class="stat-note">To reach every target</p></div>'
    + '<div class="card"><p class="stat-label">Overall</p><p class="stat-value">' + (totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0) + '%</p><p class="stat-note">Of all targets combined</p></div>'
    + '</section>';
  html += '<section class="grid-2">' + state.goals.map((g) => {
    const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
    const monthsLeft = Math.max(1, Math.round((new Date(g.due + 'T00:00:00') - new Date('2026-11-26T00:00:00')) / (30.44 * 24 * 3600 * 1000)));
    const perMonth = (g.target - g.saved) / monthsLeft;
    return '<div class="card goal-card"><div class="goal-head"><h2>' + escapeHtml(g.name) + '</h2>'
      + '<span class="pill terra">' + Math.round(pct) + '%</span></div>'
      + '<p class="goal-figs"><strong>' + money(g.saved) + '</strong> saved of <strong>' + money(g.target) + '</strong> · target date ' + prettyDate(g.due) + '</p>'
      + '<div class="bar terra"><span style="width:' + pct.toFixed(1) + '%"></span></div>'
      + '<p class="goal-figs">' + escapeHtml(g.note || '') + '</p>'
      + '<p class="goal-figs">About <strong>' + money(perMonth) + ' a month</strong> reaches this goal on time.</p>'
      + '<div class="form-actions" style="justify-content:flex-start"><button class="btn btn-terra" type="button" data-action="contribute" data-id="' + g.id + '">Add savings</button>'
      + '<button class="btn btn-small btn-danger" type="button" data-action="delete-goal" data-id="' + g.id + '">Remove goal</button></div></div>';
  }).join('') + '</section>';
  html += '<section class="card"><div class="section-head"><div><h2>Start a new goal</h2>'
    + '<p class="hint">A holiday, a repair fund, a deposit — give it a target and a date, then feed it a little each month.</p></div>'
    + '<button class="btn btn-primary" type="button" data-action="add-goal">+ New goal</button></div></section>';
  return html;
}

export function billsView(state) {
  const upcoming = upcomingBills(state);
  const paid = state.bills.filter((b) => b.paid).slice().sort((a, b) => (a.due < b.due ? 1 : -1));
  const dueTotal = upcoming.reduce((acc, b) => acc + b.amount, 0);
  const billRow = (b) => '<div class="bill-row' + (b.paid ? ' paid' : '') + '"><div><span class="bill-main">' + escapeHtml(b.name) + '</span>'
    + '<span class="bill-sub" style="display:block">Due ' + prettyDate(b.due) + ' · ' + escapeHtml(categoryById(state, b.category).name)
    + (b.autopay ? ' · autopay' : ' · pay manually') + (b.paid ? ' · paid' : '') + '</span></div>'
    + '<div class="bill-side"><strong>' + money(b.amount) + '</strong>'
    + (b.paid ? '<span class="pill">Paid</span>' : '<button class="btn btn-small btn-primary" type="button" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button>')
    + '<button class="btn btn-small btn-danger" type="button" data-action="delete-bill" data-id="' + b.id + '">Remove</button></div></div>';
  let html = '<section class="grid-stats">'
    + '<div class="card accent-terra"><p class="stat-label">Still to pay</p><p class="stat-value">' + moneyShort(dueTotal) + '</p><p class="stat-note">Across ' + upcoming.length + ' bills</p></div>'
    + '<div class="card"><p class="stat-label">Next due</p><p class="stat-value">' + (upcoming.length ? prettyDate(upcoming[0].due).replace(/ \d{4}$/, '') : '—') + '</p><p class="stat-note">' + (upcoming.length ? escapeHtml(upcoming[0].name) : 'Nothing outstanding') + '</p></div>'
    + '<div class="card accent-gold"><p class="stat-label">On autopay</p><p class="stat-value">' + state.bills.filter((b) => b.autopay && !b.paid).length + '</p><p class="stat-note">Bills that pay themselves</p></div>'
    + '<div class="card"><p class="stat-label">Paid</p><p class="stat-value">' + paid.length + '</p><p class="stat-note">Settled bills on record</p></div>'
    + '</section>';
  html += '<section class="grid-2"><div class="card"><div class="section-head"><div><h2>Upcoming bills</h2>'
    + '<p class="hint">Marking a bill paid also records it as a transaction.</p></div>'
    + '<button class="btn" type="button" data-action="add-bill">+ Add bill</button></div>'
    + (upcoming.length ? upcoming.map(billRow).join('') : '<p class="empty-note">Nothing due. Add a bill so it is not forgotten.</p>') + '</div>';
  html += '<div class="card"><h2>Already paid</h2><p class="hint">Settled bills stay here as a record.</p>'
    + (paid.length ? paid.map(billRow).join('') : '<p class="empty-note">No paid bills yet.</p>') + '</div></section>';
  return html;
}

export function reportsView(state, monthId) {
  const totals = monthTotals(state, monthId);
  const rows = budgetRows(state, monthId).filter((r) => r.spent > 0 && r.cat.id !== 'savings');
  const donutItems = rows.map((r) => ({ label: r.cat.name, value: r.spent, color: r.cat.color }));
  const series = trendSeries(state);
  const insights = monthInsights(state, monthId);
  const topTx = monthTransactions(state, monthId).filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5);
  const monthLabel = (MONTHS.find((m) => m.id === monthId) || {}).label || monthId;
  let html = '<section class="grid-2"><div class="card"><h2>Where the money went</h2>'
    + '<p class="hint">Spending by category in ' + escapeHtml(monthLabel) + ', savings transfers excluded.</p>'
    + '<div class="chart-wrap">' + donutChart(donutItems) + '</div>'
    + '<ul class="legend">' + donutItems.map((i) => '<li><span class="swatch" style="background:' + i.color + '"></span>'
      + escapeHtml(i.label) + ' — ' + money(i.value) + '</li>').join('') + '</ul></div>';
  html += '<div class="card"><h2>Six-month trend</h2><p class="hint">Income, spending and savings from June to November 2026.</p>'
    + '<div class="chart-wrap">' + trendChart(series) + '</div>'
    + '<dl class="kv" style="margin-top:12px"><dt>This month’s income</dt><dd>' + money(totals.income) + '</dd>'
    + '<dt>Spending</dt><dd>' + money(totals.spending) + '</dd><dt>Saved</dt><dd>' + money(totals.saved) + '</dd>'
    + '<dt>Left over</dt><dd>' + money(totals.left) + '</dd></dl></div></section>';
  html += '<section class="grid-2"><div class="card"><h2>Biggest payments</h2><p class="hint">The five largest expenses this month.</p>'
    + '<ul class="mini-list">' + topTx.map((t) => '<li><span>' + escapeHtml(t.description)
      + '<span class="sub">' + prettyDate(t.date) + ' · ' + escapeHtml(categoryById(state, t.category).name) + '</span></span><span>' + money(t.amount) + '</span></li>').join('') + '</ul></div>';
  html += '<div class="card"><h2>Reading the month</h2><p class="hint">Plain-language notes worked out from your figures.</p>'
    + (insights.length ? '<ul class="mini-list">' + insights.map((s) => '<li><span>' + escapeHtml(s) + '</span></li>').join('') + '</ul>' : '<p class="empty-note">Nothing to flag this month.</p>')
    + '<p class="inline-note" style="margin-top:12px">A steady savings habit matters more than a perfect month: even a small regular transfer builds the emergency fund that keeps a surprise bill from becoming debt.</p></div></section>';
  html += '<section class="card"><h2>Month by month</h2><p class="hint">The same figures as the trend chart, in a table.</p>'
    + '<table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th><th class="num">Left</th></tr></thead><tbody>'
    + series.map((s) => '<tr><td>' + escapeHtml((MONTHS.find((m) => m.id === s.month) || { label: s.month }).label || s.month) + '</td>'
      + '<td class="num">' + money(s.income) + '</td><td class="num">' + money(s.spending) + '</td><td class="num">' + money(s.saved) + '</td>'
      + '<td class="num">' + money(s.income - s.spending - s.saved) + '</td></tr>').join('') + '</tbody></table></section>';
  return html;
}

export function householdView(state, monthId) {
  const totals = monthTotals(state, monthId);
  const incomeRows = monthTransactions(state, monthId).filter((t) => t.type === 'income');
  const planned = budgetRows(state, monthId).reduce((acc, r) => acc + r.budget, 0);
  let html = '<section class="grid-2"><div class="card"><h2>' + escapeHtml(state.household.name) + '</h2>'
    + '<p class="hint">Everyone who shares this budget.</p>'
    + '<ul class="mini-list">' + state.household.members.map((m) => '<li><span>' + escapeHtml(m.name)
      + '<span class="sub">' + escapeHtml(m.role) + '</span></span></li>').join('') + '</ul>'
    + '<div class="field" style="margin-top:16px"><label for="household-name">Household name</label>'
    + '<input type="text" id="household-name" value="' + escapeHtml(state.household.name) + '"></div>'
    + '<button class="btn" type="button" data-action="save-household">Save name</button></div>';
  html += '<div class="card"><h2>Income this month</h2><p class="hint">Where the money comes from.</p>'
    + '<ul class="mini-list">' + incomeRows.map((t) => '<li><span>' + escapeHtml(t.description)
      + '<span class="sub">' + prettyDate(t.date) + '</span></span><span class="amount-in">+' + money(t.amount) + '</span></li>').join('') + '</ul>'
    + '<dl class="kv" style="margin-top:12px"><dt>Total income</dt><dd>' + money(totals.income) + '</dd>'
    + '<dt>Total planned budget</dt><dd>' + money(planned) + '</dd>'
    + '<dt>Unplanned cushion</dt><dd>' + money(totals.income - planned) + '</dd></dl></div></section>';
  html += '<section class="grid-2"><div class="card"><h2>Your data</h2>'
    + '<p class="hint">Figures are stored only in this browser. Export a copy or start again from the sample household.</p>'
    + '<div class="form-actions" style="justify-content:flex-start"><button class="btn" type="button" data-action="export-csv">Export this month (CSV)</button>'
    + '<button class="btn btn-danger" type="button" data-action="reset-data">Reset to sample data</button></div></div>';
  html += '<div class="card"><h2>How HearthLedger works</h2>'
    + '<p class="hint">Set a monthly amount for each category on the Monthly Budget page, record payments as they happen, and check the Overview each week. Savings transfers count towards the savings budget, bills marked paid become transactions, and Reports turns it all into charts.</p>'
    + '<p class="hint">A budget that survives real life is reviewed, not obeyed blindly: when a category runs over twice in a row, raise its budget or move money from a category that never uses its full amount.</p></div></section>';
  return html;
}

// ---- Modal forms ----

export function txForm(state, tx) {
  const t = tx || { date: '2026-11-26', type: 'expense', category: 'groceries', description: '', amount: '', who: 'Maya' };
  const catOptions = allCategories(state).map((c) =>
    '<option value="' + c.id + '"' + (t.category === c.id ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>').join('');
  const memberOptions = state.household.members.map((m) =>
    '<option value="' + escapeHtml(m.name) + '"' + (t.who === m.name ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>').join('');
  return '<form id="tx-form"><div class="field-row"><div class="field"><label for="f-type">Type</label>'
    + '<select id="f-type"><option value="expense"' + (t.type === 'expense' ? ' selected' : '') + '>Spending</option>'
    + '<option value="income"' + (t.type === 'income' ? ' selected' : '') + '>Income</option>'
    + '<option value="savings"' + (t.type === 'savings' ? ' selected' : '') + '>Savings transfer</option></select></div>'
    + '<div class="field"><label for="f-amount">Amount ($)</label><input type="number" id="f-amount" min="0" step="0.01" required value="' + (t.amount === '' ? '' : t.amount) + '"></div></div>'
    + '<div class="field"><label for="f-desc">Description</label><input type="text" id="f-desc" required value="' + escapeHtml(t.description) + '" placeholder="e.g. Market Basket — weekly shop"></div>'
    + '<div class="field-row"><div class="field"><label for="f-category">Category</label><select id="f-category">' + catOptions + '</select></div>'
    + '<div class="field"><label for="f-date">Date</label><input type="date" id="f-date" required value="' + t.date + '"></div></div>'
    + '<div class="field"><label for="f-who">Who</label><select id="f-who">' + memberOptions + '</select></div>'
    + '<div class="form-actions"><button class="btn" type="button" data-action="close-modal">Cancel</button>'
    + '<button class="btn btn-primary" type="submit">' + (tx ? 'Save changes' : 'Add transaction') + '</button></div></form>';
}

export function goalForm() {
  return '<form id="goal-form"><div class="field"><label for="g-name">Goal name</label><input type="text" id="g-name" required placeholder="e.g. New bicycle"></div>'
    + '<div class="field-row"><div class="field"><label for="g-target">Target ($)</label><input type="number" id="g-target" min="1" step="1" required></div>'
    + '<div class="field"><label for="g-due">Target date</label><input type="date" id="g-due" required value="2027-06-30"></div></div>'
    + '<div class="field"><label for="g-note">Note</label><input type="text" id="g-note" placeholder="What is it for?"></div>'
    + '<div class="form-actions"><button class="btn" type="button" data-action="close-modal">Cancel</button>'
    + '<button class="btn btn-primary" type="submit">Create goal</button></div></form>';
}

export function contributeForm(goal) {
  return '<form id="contribute-form"><p class="hint">Adding savings to <strong>' + escapeHtml(goal.name) + '</strong> also records a savings transfer in the current month.</p>'
    + '<div class="field"><label for="c-amount">Amount ($)</label><input type="number" id="c-amount" min="1" step="1" required value="50"></div>'
    + '<div class="form-actions"><button class="btn" type="button" data-action="close-modal">Cancel</button>'
    + '<button class="btn btn-terra" type="submit">Add savings</button></div></form>';
}

export function billForm(state) {
  const catOptions = allCategories(state).map((c) => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join('');
  return '<form id="bill-form"><div class="field"><label for="b-name">Bill name</label><input type="text" id="b-name" required placeholder="e.g. Home insurance"></div>'
    + '<div class="field-row"><div class="field"><label for="b-amount">Amount ($)</label><input type="number" id="b-amount" min="0" step="0.01" required></div>'
    + '<div class="field"><label for="b-due">Due date</label><input type="date" id="b-due" required value="2026-12-15"></div></div>'
    + '<div class="field-row"><div class="field"><label for="b-category">Category</label><select id="b-category">' + catOptions + '</select></div>'
    + '<div class="field"><label for="b-autopay">Autopay</label><select id="b-autopay"><option value="no">Pay manually</option><option value="yes">Autopay</option></select></div></div>'
    + '<div class="form-actions"><button class="btn" type="button" data-action="close-modal">Cancel</button>'
    + '<button class="btn btn-primary" type="submit">Add bill</button></div></form>';
}

export function categoryForm() {
  return '<form id="category-form"><div class="field"><label for="cat-name">Category name</label><input type="text" id="cat-name" required placeholder="e.g. Pets"></div>'
    + '<div class="field"><label for="cat-budget">Monthly budget ($)</label><input type="number" id="cat-budget" min="0" step="1" required value="100"></div>'
    + '<div class="form-actions"><button class="btn" type="button" data-action="close-modal">Cancel</button>'
    + '<button class="btn btn-primary" type="submit">Add category</button></div></form>';
}
