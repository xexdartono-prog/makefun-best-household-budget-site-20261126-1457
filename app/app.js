// HearthLedger entry point: routing between sections, the month picker,
// modals, and every button on the page. Views come from views.js; all
// figures come from state.js so every page agrees with the others.

import { MONTHS } from './data.js';
import {
  loadState, money, moneyShort, monthTotals, newId, resetState, saveState, upcomingBills,
} from './state.js';
import {
  PAGE_META, billForm, budgetView, categoryForm, contributeForm, goalForm, goalsView,
  billsView, householdView, overviewView, reportsView, transactionsView, txForm,
} from './views.js';

let state = loadState();
let monthId = '2026-11';
const ui = { search: '', type: 'all', category: 'all' };
let editingTxId = null;
let contributingGoalId = null;

const viewEl = document.getElementById('view');
const titleEl = document.getElementById('page-title');
const subtitleEl = document.getElementById('page-subtitle');
const monthSelect = document.getElementById('month-select');
const backdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');

function currentRoute() {
  const hash = location.hash.replace(/^#\//, '');
  return PAGE_META[hash] ? hash : 'overview';
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  setTimeout(() => { toastEl.hidden = true; }, 3200);
}

function render() {
  const route = currentRoute();
  const [title, subtitle] = PAGE_META[route];
  titleEl.textContent = title;
  subtitleEl.textContent = subtitle;
  document.title = 'HearthLedger — ' + title;
  document.querySelectorAll('#main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  const totals = monthTotals(state, monthId);
  document.getElementById('sidebar-left').textContent = moneyShort(totals.left);
  const bills = upcomingBills(state);
  const due = bills.reduce((acc, b) => acc + b.amount, 0);
  document.getElementById('sidebar-left-note').textContent = bills.length
    ? money(due) + ' of bills still to pay.'
    : 'All bills are settled.';
  if (route === 'overview') viewEl.innerHTML = overviewView(state, monthId);
  else if (route === 'budget') viewEl.innerHTML = budgetView(state, monthId);
  else if (route === 'transactions') viewEl.innerHTML = transactionsView(state, monthId, ui);
  else if (route === 'goals') viewEl.innerHTML = goalsView(state);
  else if (route === 'bills') viewEl.innerHTML = billsView(state);
  else if (route === 'reports') viewEl.innerHTML = reportsView(state, monthId);
  else viewEl.innerHTML = householdView(state, monthId);
  window.scrollTo(0, 0);
}

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  backdrop.hidden = false;
  const first = modalBody.querySelector('input, select');
  if (first) first.focus();
}

function closeModal() {
  backdrop.hidden = true;
  modalBody.innerHTML = '';
  editingTxId = null;
  contributingGoalId = null;
}

function openTxModal(tx) {
  editingTxId = tx ? tx.id : null;
  openModal(tx ? 'Edit transaction' : 'Add transaction', txForm(state, tx));
  document.getElementById('tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amount = Number(document.getElementById('f-amount').value);
    if (!(amount > 0)) { showToast('Enter an amount above zero.'); return; }
    const record = {
      id: editingTxId || newId('t'),
      type: document.getElementById('f-type').value,
      amount: Math.round(amount * 100) / 100,
      description: document.getElementById('f-desc').value.trim(),
      category: document.getElementById('f-category').value,
      date: document.getElementById('f-date').value,
      who: document.getElementById('f-who').value,
    };
    if (record.type === 'savings') record.category = 'savings';
    if (editingTxId) {
      state.transactions = state.transactions.map((t) => (t.id === editingTxId ? record : t));
      showToast('Transaction updated.');
    } else {
      state.transactions.push(record);
      showToast('Transaction added.');
    }
    monthId = record.date.slice(0, 7);
    monthSelect.value = MONTHS.some((m) => m.id === monthId) ? monthId : monthSelect.value;
    saveState(state);
    closeModal();
    render();
  });
}

function openGoalModal() {
  openModal('New savings goal', goalForm());
  document.getElementById('goal-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    state.goals.push({
      id: newId('g'),
      name: document.getElementById('g-name').value.trim(),
      target: Number(document.getElementById('g-target').value),
      saved: 0,
      due: document.getElementById('g-due').value,
      note: document.getElementById('g-note').value.trim(),
    });
    saveState(state);
    closeModal();
    render();
    showToast('Goal created.');
  });
}

function openContributeModal(goal) {
  contributingGoalId = goal.id;
  openModal('Add savings', contributeForm(goal));
  document.getElementById('contribute-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amount = Number(document.getElementById('c-amount').value);
    if (!(amount > 0)) { showToast('Enter an amount above zero.'); return; }
    const g = state.goals.find((x) => x.id === contributingGoalId);
    if (!g) return;
    g.saved = Math.round((g.saved + amount) * 100) / 100;
    state.transactions.push({
      id: newId('t'), date: monthId + '-26', type: 'savings', category: 'savings',
      description: 'Transfer to ' + g.name.toLowerCase(), amount,
      who: state.household.members[0].name,
    });
    saveState(state);
    closeModal();
    render();
    showToast(money(amount) + ' added to ' + g.name + '.');
  });
}

function openBillModal() {
  openModal('Add a bill', billForm(state));
  document.getElementById('bill-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    state.bills.push({
      id: newId('b'),
      name: document.getElementById('b-name').value.trim(),
      amount: Number(document.getElementById('b-amount').value),
      due: document.getElementById('b-due').value,
      category: document.getElementById('b-category').value,
      autopay: document.getElementById('b-autopay').value === 'yes',
      paid: false,
    });
    saveState(state);
    closeModal();
    render();
    showToast('Bill added.');
  });
}

function openCategoryModal() {
  openModal('Add a budget category', categoryForm());
  document.getElementById('category-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = document.getElementById('cat-name').value.trim();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || newId('cat');
    state.customCategories = state.customCategories || [];
    state.customCategories.push({ id, name, color: '#8a6fb8' });
    state.budgets[id] = Number(document.getElementById('cat-budget').value) || 0;
    saveState(state);
    closeModal();
    render();
    showToast('Category added.');
  });
}

function exportCsv() {
  const rows = [['Date', 'Type', 'Category', 'Description', 'Who', 'Amount']];
  for (const t of state.transactions.filter((x) => x.date.startsWith(monthId))) {
    rows.push([t.date, t.type, t.category, '"' + t.description.replace(/"/g, '""') + '"', t.who || '', t.amount]);
  }
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hearthledger-' + monthId + '.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV downloaded.');
}

document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'close-modal') closeModal();
  else if (action === 'add-tx') openTxModal(null);
  else if (action === 'edit-tx') openTxModal(state.transactions.find((t) => t.id === id));
  else if (action === 'delete-tx') {
    if (confirm('Delete this transaction?')) {
      state.transactions = state.transactions.filter((t) => t.id !== id);
      saveState(state); render(); showToast('Transaction deleted.');
    }
  } else if (action === 'add-goal') openGoalModal();
  else if (action === 'contribute') openContributeModal(state.goals.find((g) => g.id === id));
  else if (action === 'delete-goal') {
    if (confirm('Remove this goal?')) {
      state.goals = state.goals.filter((g) => g.id !== id);
      saveState(state); render(); showToast('Goal removed.');
    }
  } else if (action === 'add-bill') openBillModal();
  else if (action === 'pay-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill && !bill.paid) {
      bill.paid = true;
      state.transactions.push({
        id: newId('t'), date: bill.due, type: 'expense', category: bill.category,
        description: bill.name, amount: bill.amount, who: state.household.members[0].name,
      });
      saveState(state); render(); showToast(bill.name + ' marked paid and recorded.');
    }
  } else if (action === 'delete-bill') {
    if (confirm('Remove this bill?')) {
      state.bills = state.bills.filter((b) => b.id !== id);
      saveState(state); render(); showToast('Bill removed.');
    }
  } else if (action === 'add-category') openCategoryModal();
  else if (action === 'save-household') {
    const name = document.getElementById('household-name').value.trim();
    if (name) { state.household.name = name; saveState(state); render(); showToast('Household name saved.'); }
  } else if (action === 'export-csv') exportCsv();
  else if (action === 'reset-data') {
    if (confirm('Replace everything with the sample household figures?')) {
      state = resetState(); saveState(state); render(); showToast('Sample data restored.');
    }
  }
});

document.addEventListener('change', (ev) => {
  const budgetInput = ev.target.closest('[data-budget-for]');
  if (budgetInput) {
    const value = Math.max(0, Number(budgetInput.value) || 0);
    state.budgets[budgetInput.dataset.budgetFor] = value;
    saveState(state);
    render();
    showToast('Budget updated.');
    return;
  }
  if (ev.target.id === 'tx-type') { ui.type = ev.target.value; render(); }
  if (ev.target.id === 'tx-category') { ui.category = ev.target.value; render(); }
});

document.addEventListener('input', (ev) => {
  if (ev.target.id !== 'tx-search') return;
  ui.search = ev.target.value;
  const caret = ev.target.selectionStart;
  render();
  const fresh = document.getElementById('tx-search');
  if (fresh) { fresh.focus(); fresh.setSelectionRange(caret, caret); }
});

monthSelect.innerHTML = MONTHS.map((m) => '<option value="' + m.id + '">' + m.label + '</option>').join('');
monthSelect.value = monthId;
monthSelect.addEventListener('change', () => { monthId = monthSelect.value; render(); });
document.getElementById('quick-add').addEventListener('click', () => openTxModal(null));
document.getElementById('modal-close').addEventListener('click', closeModal);
backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeModal(); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !backdrop.hidden) closeModal(); });
window.addEventListener('hashchange', render);

render();
