const defaultJourney = [
  { title: 'Application', description: 'Share your personal, KYC, income and employment details.', icon: 'clipboard', status: 'Complete' },
  { title: 'Eligibility check', description: 'We review your credit history, income and existing liabilities.', icon: 'scan', status: 'Complete' },
  { title: 'Credit limit', description: 'Your approved spending limit is set based on our credit policy.', icon: 'gauge', status: 'Complete' },
  { title: 'Card & activation', description: 'Your card is issued, delivered and ready to activate.', icon: 'card', status: 'Complete' },
  { title: 'Everyday spending', description: 'Shop with confidence while we authorize and monitor transactions.', icon: 'shopping', status: 'In progress' },
  { title: 'Monthly statement', description: 'Review your transactions, amount due and payment date each month.', icon: 'receipt', status: 'Up next' },
  { title: 'Make a payment', description: 'Pay in full or in part to update your outstanding balance.', icon: 'wallet', status: 'Up next' },
];

const createAlerts = (dueDate, hasStatement) => [
  ...(hasStatement ? [{ id: 'payment-due', title: 'Your payment is coming up', description: `Pay your bill by ${dueDate} to avoid applicable late charges.`, time: 'Today', tone: 'amber' }] : []),
  { id: 'card-ready', title: 'Your Horizon card is ready', description: 'Your card is active and ready for everyday spending.', time: 'Yesterday', tone: 'blue' },
  { id: 'security-check', title: 'Security is always on', description: 'Every card purchase is checked for fraud and unusual activity.', time: '2 days ago', tone: 'mint' },
];

export const demoCustomers = [
  {
    id: 'aarav-mehta',
    name: 'Aarav Mehta',
    mobile: '9876543210',
    account: {
      name: 'Aarav Mehta',
      cardName: 'Horizon Rewards',
      cardNumber: '••••  ••••  ••••  4829',
      creditLimit: 400000,
      outstanding: 12480,
      dueDate: '24 Dec 2026',
      statementDate: '01 Dec 2026',
      minimumDue: 1248,
      chargesAndInterest: 0,
      cardStatus: 'Active',
      hasStatement: true,
    },
    paymentAccounts: {
      upi: [
        { id: 'primary-upi', label: 'My UPI', address: 'aarav.mehta@okaxis', provider: 'Axis Bank' },
        { id: 'backup-upi', label: 'Backup UPI', address: 'aarav@okhdfcbank', provider: 'HDFC Bank' },
      ],
      bank: [
        { id: 'salary-account', label: 'Salary account', bank: 'HDFC Bank', number: '•••• 9061', type: 'Savings' },
        { id: 'everyday-account', label: 'Everyday account', bank: 'Axis Bank', number: '•••• 1842', type: 'Savings' },
      ],
      netBanking: ['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank'],
    },
    transactions: [
      { id: 'aarav-1', merchant: 'Blue Tokai Coffee', category: 'Food & drink', date: 'Today, 10:42 AM', amount: -480, icon: 'coffee', tone: 'peach' },
      { id: 'aarav-2', merchant: 'Urban Ladder', category: 'Shopping', date: 'Yesterday, 6:18 PM', amount: -6499, icon: 'shopping', tone: 'lavender' },
      { id: 'aarav-3', merchant: 'Shell Fuel Station', category: 'Fuel', date: '29 Nov 2026, 9:05 AM', amount: -2500, icon: 'fuel', tone: 'mint' },
      { id: 'aarav-4', merchant: 'Swiggy', category: 'Food & drink', date: '27 Nov 2026, 8:32 PM', amount: -860, icon: 'food', tone: 'yellow' },
    ],
    alerts: createAlerts('24 Dec 2026', true),
    cardJourney: defaultJourney,
  },
  {
    id: 'riya-sharma',
    name: 'Riya Sharma',
    mobile: '9000000001',
    account: {
      name: 'Riya Sharma',
      cardName: 'Horizon Starter',
      cardNumber: '••••  ••••  ••••  7316',
      creditLimit: 150000,
      outstanding: 0,
      dueDate: '—',
      statementDate: 'Not generated yet',
      minimumDue: 0,
      chargesAndInterest: 0,
      cardStatus: 'New card · ready to use',
      hasStatement: false,
    },
    paymentAccounts: {
      upi: [
        { id: 'riya-upi', label: 'Personal UPI', address: 'riya.sharma@okhdfcbank', provider: 'HDFC Bank' },
        { id: 'riya-backup-upi', label: 'Backup UPI', address: 'riyasharma@okaxis', provider: 'Axis Bank' },
      ],
      bank: [
        { id: 'riya-salary', label: 'Salary account', bank: 'HDFC Bank', number: '•••• 2834', type: 'Savings' },
        { id: 'riya-savings', label: 'Savings account', bank: 'ICICI Bank', number: '•••• 7791', type: 'Savings' },
      ],
      netBanking: ['HDFC Bank', 'ICICI Bank', 'Axis Bank', 'State Bank of India'],
    },
    transactions: [],
    alerts: createAlerts('—', false),
    cardJourney: [
      { title: 'Application', description: 'Your personal, KYC and income details have been verified.', icon: 'clipboard', status: 'Complete' },
      { title: 'Eligibility check', description: 'Your credit history and eligibility review are complete.', icon: 'scan', status: 'Complete' },
      { title: 'Credit limit', description: 'Your starter credit limit has been approved.', icon: 'gauge', status: 'Complete' },
      { title: 'Card & activation', description: 'Your new Horizon Starter card is ready to use.', icon: 'card', status: 'Complete' },
      { title: 'Everyday spending', description: 'Make your first purchase with your new card.', icon: 'shopping', status: 'Up next' },
      { title: 'Monthly statement', description: 'Your first statement will be available after card activity.', icon: 'receipt', status: 'Up next' },
      { title: 'Make a payment', description: 'Your first payment will be due after your statement is generated.', icon: 'wallet', status: 'Up next' },
    ],
  },
  {
    id: 'dev-malhotra',
    name: 'Dev Malhotra',
    mobile: '9000000002',
    account: {
      name: 'Dev Malhotra',
      cardName: 'Horizon Everyday',
      cardNumber: '••••  ••••  ••••  2684',
      creditLimit: 250000,
      outstanding: 31200,
      dueDate: '27 Dec 2026',
      statementDate: '03 Dec 2026',
      minimumDue: 3120,
      chargesAndInterest: 0,
      cardStatus: 'Active',
      hasStatement: true,
    },
    paymentAccounts: {
      upi: [{ id: 'dev-upi', label: 'Main UPI', address: 'dev.malhotra@okaxis', provider: 'Axis Bank' }],
      bank: [{ id: 'dev-salary', label: 'Salary account', bank: 'ICICI Bank', number: '•••• 5108', type: 'Savings' }],
      netBanking: ['ICICI Bank', 'Axis Bank', 'HDFC Bank', 'State Bank of India'],
    },
    transactions: [
      { id: 'dev-1', merchant: 'Reliance Digital', category: 'Electronics', date: 'Today, 11:15 AM', amount: -18499, icon: 'shopping', tone: 'lavender' },
      { id: 'dev-2', merchant: 'Third Wave Coffee', category: 'Food & drink', date: 'Yesterday, 9:20 AM', amount: -395, icon: 'coffee', tone: 'peach' },
      { id: 'dev-3', merchant: 'Indian Oil', category: 'Fuel', date: '30 Nov 2026, 6:10 PM', amount: -3200, icon: 'fuel', tone: 'mint' },
    ],
    alerts: createAlerts('27 Dec 2026', true),
    cardJourney: defaultJourney,
  },
  {
    id: 'sana-iqbal',
    name: 'Sana Iqbal',
    mobile: '9000000003',
    account: {
      name: 'Sana Iqbal',
      cardName: 'Horizon Signature',
      cardNumber: '••••  ••••  ••••  9142',
      creditLimit: 600000,
      outstanding: 68750,
      dueDate: '29 Dec 2026',
      statementDate: '04 Dec 2026',
      minimumDue: 6875,
      chargesAndInterest: 0,
      cardStatus: 'Active',
      hasStatement: true,
    },
    paymentAccounts: {
      upi: [
        { id: 'sana-upi', label: 'Primary UPI', address: 'sana.iqbal@okicici', provider: 'ICICI Bank' },
        { id: 'sana-backup-upi', label: 'Backup UPI', address: 'sana.iqbal@okaxis', provider: 'Axis Bank' },
      ],
      bank: [
        { id: 'sana-salary', label: 'Salary account', bank: 'ICICI Bank', number: '•••• 6230', type: 'Savings' },
        { id: 'sana-joint', label: 'Savings account', bank: 'HDFC Bank', number: '•••• 1945', type: 'Savings' },
      ],
      netBanking: ['ICICI Bank', 'HDFC Bank', 'Kotak Mahindra Bank', 'Axis Bank'],
    },
    transactions: [
      { id: 'sana-1', merchant: 'Fabindia', category: 'Shopping', date: 'Today, 12:05 PM', amount: -12750, icon: 'shopping', tone: 'lavender' },
      { id: 'sana-2', merchant: 'The Bombay Canteen', category: 'Dining', date: 'Yesterday, 8:45 PM', amount: -4820, icon: 'food', tone: 'yellow' },
      { id: 'sana-3', merchant: 'Vistara Airlines', category: 'Travel', date: '01 Dec 2026, 2:30 PM', amount: -28600, icon: 'travel', tone: 'peach' },
    ],
    alerts: createAlerts('29 Dec 2026', true),
    cardJourney: defaultJourney,
  },
];

export const defaultCustomer = demoCustomers[0];
export const getDemoCustomerByMobile = (mobile) => demoCustomers.find((customer) => customer.mobile === mobile);
export const account = defaultCustomer.account;
export const paymentAccounts = defaultCustomer.paymentAccounts;
export const transactions = defaultCustomer.transactions;
export const alerts = defaultCustomer.alerts;
export const cardJourney = defaultCustomer.cardJourney;

export const features = [
  { title: 'Transaction history', description: 'Every purchase, all in one place.', icon: 'history' },
  { title: 'Monthly statements', description: 'Your bill, charges and due date.', icon: 'receipt' },
  { title: 'Card controls', description: 'Block or unblock your card anytime.', icon: 'shield' },
  { title: 'Refunds & disputes', description: 'Track a refund or raise a concern.', icon: 'refresh' },
  { title: 'Smart notifications', description: 'Stay in the know with every spend.', icon: 'bell' },
  { title: 'Manage your limit', description: 'Keep an eye on available credit.', icon: 'sliders' },
];
