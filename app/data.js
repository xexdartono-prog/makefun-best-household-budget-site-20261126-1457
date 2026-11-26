// Seed figures for HearthLedger: one household, two months of transactions,
// budgets, goals and bills. Used on first load, then the household's own
// edits (kept in localStorage) take over.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#145c4d' },
  { id: 'groceries', name: 'Groceries', color: '#7a9e43' },
  { id: 'utilities', name: 'Utilities', color: '#d9a441' },
  { id: 'transport', name: 'Transport', color: '#4a7fa5' },
  { id: 'dining', name: 'Dining out', color: '#c96f4a' },
  { id: 'health', name: 'Health', color: '#b3546e' },
  { id: 'kids', name: 'Kids & school', color: '#8a6fb8' },
  { id: 'entertainment', name: 'Entertainment', color: '#3f9d8f' },
  { id: 'shopping', name: 'Shopping', color: '#a85832' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#6b7a72' },
  { id: 'savings', name: 'Savings', color: '#1e7d4f' },
  { id: 'other', name: 'Other', color: '#9c8a6d' },
];

export const MONTHS = [
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
  { id: '2026-12', label: 'December 2026' },
];

let seq = 0;
function tx(date, type, category, description, amount, who) {
  seq += 1;
  return { id: 't' + seq, date, type, category, description, amount, who };
}

export function seedState() {
  seq = 0;
  return {
    household: {
      name: 'The Hartley Household',
      currency: 'USD',
      members: [
        { name: 'Maya', role: 'Earner — product designer' },
        { name: 'Daniel', role: 'Earner — school teacher' },
        { name: 'Sofia', role: 'Age 9' },
        { name: 'Leo', role: 'Age 6' },
      ],
    },
    budgets: {
      housing: 1650, groceries: 720, utilities: 310, transport: 260,
      dining: 240, health: 180, kids: 220, entertainment: 150,
      shopping: 200, subscriptions: 85, savings: 700, other: 120,
    },
    customCategories: [],
    transactions: [
      tx('2026-11-01', 'income', 'other', 'Maya — monthly salary', 3380, 'Maya'),
      tx('2026-11-01', 'income', 'other', 'Daniel — monthly salary', 2950, 'Daniel'),
      tx('2026-11-01', 'expense', 'housing', 'Rent — Maple Street flat', 1650, 'Maya'),
      tx('2026-11-02', 'savings', 'savings', 'Transfer to emergency fund', 500, 'Maya'),
      tx('2026-11-02', 'expense', 'groceries', 'Market Basket — weekly shop', 132.65, 'Daniel'),
      tx('2026-11-02', 'expense', 'kids', 'School supplies for Sofia and Leo', 34.20, 'Maya'),
      tx('2026-11-03', 'expense', 'transport', 'Fuel', 52.30, 'Daniel'),
      tx('2026-11-03', 'expense', 'subscriptions', 'Music streaming', 11.99, 'Maya'),
      tx('2026-11-04', 'expense', 'dining', 'Noodle House — family dinner', 42.50, 'Maya'),
      tx('2026-11-05', 'expense', 'transport', 'Monthly transit passes', 96.00, 'Daniel'),
      tx('2026-11-06', 'expense', 'utilities', 'Electricity bill', 118.40, 'Maya'),
      tx('2026-11-06', 'expense', 'health', 'Pharmacy', 23.60, 'Maya'),
      tx('2026-11-07', 'expense', 'groceries', 'FreshMart', 96.20, 'Daniel'),
      tx('2026-11-07', 'expense', 'subscriptions', 'Cloud photo storage', 9.99, 'Maya'),
      tx('2026-11-08', 'expense', 'dining', 'Café Luna — coffee and cake', 18.75, 'Maya'),
      tx('2026-11-09', 'expense', 'utilities', 'Water bill', 46.20, 'Daniel'),
      tx('2026-11-09', 'expense', 'entertainment', 'Cinema tickets', 38.00, 'Maya'),
      tx('2026-11-10', 'expense', 'kids', 'Soccer club fees', 85.00, 'Daniel'),
      tx('2026-11-11', 'expense', 'shopping', 'Winter boots for Leo', 89.99, 'Maya'),
      tx('2026-11-12', 'expense', 'utilities', 'Home internet', 59.99, 'Maya'),
      tx('2026-11-13', 'expense', 'groceries', 'Market Basket — weekly shop', 148.90, 'Daniel'),
      tx('2026-11-14', 'income', 'other', 'Maya — freelance illustration', 520, 'Maya'),
      tx('2026-11-14', 'expense', 'other', 'Birthday gift for neighbour', 25.00, 'Maya'),
      tx('2026-11-15', 'expense', 'utilities', 'Mobile phones', 84.00, 'Daniel'),
      tx('2026-11-15', 'expense', 'dining', 'Family pizza night', 56.20, 'Daniel'),
      tx('2026-11-16', 'savings', 'savings', 'Transfer to holiday fund', 200, 'Daniel'),
      tx('2026-11-16', 'expense', 'entertainment', 'Movie night snacks', 16.40, 'Maya'),
      tx('2026-11-17', 'expense', 'transport', 'Fuel', 47.80, 'Maya'),
      tx('2026-11-18', 'expense', 'housing', 'Plumber — leaking tap', 95.00, 'Daniel'),
      tx('2026-11-18', 'expense', 'groceries', 'Corner Grocer — top-up shop', 58.35, 'Maya'),
      tx('2026-11-18', 'expense', 'subscriptions', 'News subscription', 14.00, 'Daniel'),
      tx('2026-11-19', 'expense', 'health', 'Dentist copay — Daniel', 45.00, 'Daniel'),
      tx('2026-11-20', 'expense', 'transport', 'Parking at the market', 18.00, 'Maya'),
      tx('2026-11-20', 'expense', 'shopping', 'Bed linen and towels', 42.30, 'Maya'),
      tx('2026-11-21', 'expense', 'kids', 'Picture books', 27.50, 'Maya'),
      tx('2026-11-21', 'expense', 'subscriptions', 'Fitness app', 19.99, 'Daniel'),
      tx('2026-11-22', 'expense', 'groceries', 'FreshMart — weekly shop', 121.75, 'Daniel'),
      tx('2026-11-22', 'expense', 'other', 'Postage', 12.40, 'Maya'),
      tx('2026-11-23', 'expense', 'dining', 'Sunday brunch with grandparents', 64.00, 'Maya'),
      tx('2026-11-24', 'expense', 'entertainment', 'Concert tickets', 72.00, 'Daniel'),
      tx('2026-11-25', 'expense', 'groceries', 'Market Basket — weekly shop', 88.10, 'Daniel'),
      tx('2026-10-01', 'income', 'other', 'Maya — monthly salary', 3380, 'Maya'),
      tx('2026-10-01', 'income', 'other', 'Daniel — monthly salary', 2950, 'Daniel'),
      tx('2026-10-01', 'expense', 'housing', 'Rent — Maple Street flat', 1650, 'Maya'),
      tx('2026-10-03', 'savings', 'savings', 'Transfer to emergency fund', 650, 'Maya'),
      tx('2026-10-04', 'expense', 'groceries', 'Market Basket — weekly shop', 141.30, 'Daniel'),
      tx('2026-10-06', 'expense', 'utilities', 'Electricity bill', 104.75, 'Maya'),
      tx('2026-10-08', 'expense', 'transport', 'Fuel', 49.60, 'Daniel'),
      tx('2026-10-11', 'expense', 'groceries', 'FreshMart', 118.45, 'Maya'),
      tx('2026-10-12', 'expense', 'utilities', 'Home internet', 59.99, 'Maya'),
      tx('2026-10-15', 'expense', 'dining', 'Burger place — family treat', 48.90, 'Daniel'),
      tx('2026-10-18', 'expense', 'groceries', 'Market Basket — weekly shop', 129.80, 'Daniel'),
      tx('2026-10-20', 'expense', 'kids', 'School trip payment', 60.00, 'Maya'),
      tx('2026-10-24', 'expense', 'shopping', 'Autumn coats', 156.00, 'Maya'),
      tx('2026-10-27', 'expense', 'dining', 'Café Luna — lunch', 31.25, 'Maya'),
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8450, due: '2027-06-30', note: 'Three months of essentials, kept in the savings account.' },
      { id: 'g2', name: 'Winter holiday trip', target: 2400, saved: 1150, due: '2026-12-20', note: 'Train tickets and a cabin for the school break.' },
      { id: 'g3', name: 'New washing machine', target: 900, saved: 620, due: '2027-02-28', note: 'The old one rattles through every spin cycle.' },
      { id: 'g4', name: 'Kids’ education fund', target: 5000, saved: 1875, due: '2028-09-01', note: 'A little each month for Sofia and Leo.' },
    ],
    bills: [
      { id: 'b1', name: 'Rent — Maple Street flat', amount: 1650, due: '2026-12-01', category: 'housing', autopay: true, paid: false },
      { id: 'b2', name: 'Mobile phones', amount: 84, due: '2026-11-28', category: 'utilities', autopay: false, paid: false },
      { id: 'b3', name: 'Car insurance', amount: 142, due: '2026-11-30', category: 'transport', autopay: true, paid: false },
      { id: 'b4', name: 'Electricity', amount: 118.40, due: '2026-12-06', category: 'utilities', autopay: true, paid: false },
      { id: 'b5', name: 'Water', amount: 46.20, due: '2026-12-09', category: 'utilities', autopay: false, paid: false },
      { id: 'b6', name: 'Home internet', amount: 59.99, due: '2026-12-12', category: 'utilities', autopay: true, paid: false },
      { id: 'b7', name: 'Rent — November', amount: 1650, due: '2026-11-01', category: 'housing', autopay: true, paid: true },
      { id: 'b8', name: 'Electricity — November', amount: 118.40, due: '2026-11-06', category: 'utilities', autopay: true, paid: true },
    ],
    history: [
      { month: '2026-06', income: 6720, spending: 3980, saved: 600 },
      { month: '2026-07', income: 6720, spending: 4210, saved: 550 },
      { month: '2026-08', income: 6950, spending: 4055, saved: 650 },
      { month: '2026-09', income: 6850, spending: 3890, saved: 700 },
    ],
  };
}
