export const adminNavigation = [
  { id: 'dashboard', label: 'Dashboard', description: 'Business overview', icon: 'LayoutDashboard' },
  { id: 'customers', label: 'Customers', description: 'Customer management', icon: 'UsersRound' },
  { id: 'applications', label: 'Applications', description: 'Application reviews', icon: 'FileText' },
  { id: 'kyc-verification', label: 'KYC Verification', description: 'Identity verification', icon: 'ScanFace' },
  { id: 'credit-assessment', label: 'Credit Assessment', description: 'Eligibility and limits', icon: 'Gauge' },
  { id: 'card-management', label: 'Card Management', description: 'Issue and block cards', icon: 'CreditCard' },
  { id: 'transactions', label: 'Transactions', description: 'Transaction monitoring', icon: 'ArrowLeftRight' },
  { id: 'payments', label: 'Payments', description: 'Repayments and dues', icon: 'WalletCards' },
  { id: 'billing', label: 'Billing', description: 'Monthly statements', icon: 'ReceiptText' },
  { id: 'overdue-charges', label: 'Overdue & Charges', description: 'Late payment management', icon: 'CircleAlert' },
  { id: 'disputes', label: 'Disputes', description: 'Customer complaints', icon: 'MessageSquareWarning' },
  { id: 'employee-management', label: 'Employee Management', description: 'Roles and permissions', icon: 'UserCog' },
];

export const adminRecords = {
  customers: [
    { id: 'CUS-10482', name: 'Aarav Mehta', contact: 'aarav.mehta@email.test', card: 'Horizon Rewards • 4829', limit: '₹4,00,000', status: 'Active', joined: '02 Dec 2026' },
    { id: 'CUS-10481', name: 'Riya Sharma', contact: 'riya.sharma@email.test', card: 'Horizon Starter • 7316', limit: '₹1,50,000', status: 'Active', joined: '01 Dec 2026' },
    { id: 'CUS-10480', name: 'Dev Malhotra', contact: 'dev.malhotra@email.test', card: 'Horizon Everyday • 2684', limit: '₹2,50,000', status: 'Review', joined: '30 Nov 2026' },
    { id: 'CUS-10479', name: 'Sana Iqbal', contact: 'sana.iqbal@email.test', card: 'Horizon Signature • 9142', limit: '₹6,00,000', status: 'Active', joined: '29 Nov 2026' },
  ],
  applications: [
    { id: 'APP-20814', name: 'Meera Kapoor', contact: 'meera.k@email.test', card: 'Horizon Rewards', status: 'Submitted', date: '08 Dec 2026' },
    { id: 'APP-20813', name: 'Kabir Nair', contact: 'kabir.n@email.test', card: 'Horizon Everyday', status: 'In review', date: '08 Dec 2026' },
    { id: 'APP-20812', name: 'Tara Desai', contact: 'tara.d@email.test', card: 'Horizon Starter', status: 'Documents needed', date: '07 Dec 2026' },
    { id: 'APP-20811', name: 'Ishaan Rao', contact: 'ishaan.r@email.test', card: 'Horizon Rewards', status: 'Submitted', date: '07 Dec 2026' },
  ],
  'kyc-verification': [
    { id: 'KYC-7018', name: 'Meera Kapoor', contact: 'PAN •••• 821K', card: 'Aadhaar + PAN', status: 'Pending', date: '08 Dec 2026' },
    { id: 'KYC-7017', name: 'Kabir Nair', contact: 'PAN •••• 419M', card: 'Address proof', status: 'In review', date: '08 Dec 2026' },
    { id: 'KYC-7016', name: 'Tara Desai', contact: 'PAN •••• 092P', card: 'Income proof', status: 'Needs update', date: '07 Dec 2026' },
  ],
  'credit-assessment': [
    { id: 'CR-3018', name: 'Meera Kapoor', contact: 'Score 782 · Income verified', card: 'Requested ₹3,00,000', status: 'Pending', date: '08 Dec 2026' },
    { id: 'CR-3017', name: 'Kabir Nair', contact: 'Score 741 · Income verified', card: 'Requested ₹2,00,000', status: 'In review', date: '08 Dec 2026' },
    { id: 'CR-3016', name: 'Tara Desai', contact: 'Score pending · 2 documents', card: 'Requested ₹1,00,000', status: 'Needs update', date: '07 Dec 2026' },
  ],
  'card-management': [
    { id: 'CARD-9142', name: 'Sana Iqbal', contact: '•••• •••• •••• 9142', card: 'Horizon Signature', status: 'Active', date: '04 Dec 2026' },
    { id: 'CARD-7316', name: 'Riya Sharma', contact: '•••• •••• •••• 7316', card: 'Horizon Starter', status: 'Active', date: '02 Dec 2026' },
    { id: 'CARD-2684', name: 'Dev Malhotra', contact: '•••• •••• •••• 2684', card: 'Horizon Everyday', status: 'Blocked', date: '30 Nov 2026' },
  ],
  transactions: [
    { id: 'TXN-8F291', name: 'Aarav Mehta', contact: 'Blue Tokai Coffee', card: '₹480 · UPI QR', status: 'Approved', date: '08 Dec 2026, 10:42' },
    { id: 'TXN-8F290', name: 'Sana Iqbal', contact: 'Vistara Airlines', card: '₹28,600 · E-commerce', status: 'Approved', date: '08 Dec 2026, 09:18' },
    { id: 'TXN-8F289', name: 'Dev Malhotra', contact: 'Reliance Digital', card: '₹18,499 · POS', status: 'Flagged', date: '08 Dec 2026, 08:55' },
    { id: 'TXN-8F288', name: 'Riya Sharma', contact: 'Card verification', card: '₹1 · Online', status: 'Declined', date: '07 Dec 2026, 21:13' },
  ],
  payments: [
    { id: 'PAY-55108', name: 'Sana Iqbal', contact: 'UPI · ICICI Bank', card: '₹25,000', status: 'Settled', date: '08 Dec 2026, 11:06' },
    { id: 'PAY-55107', name: 'Aarav Mehta', contact: 'UPI · Axis Bank', card: '₹5,000', status: 'Processing', date: '08 Dec 2026, 10:31' },
    { id: 'PAY-55106', name: 'Dev Malhotra', contact: 'Net banking · ICICI', card: '₹10,000', status: 'Settled', date: '07 Dec 2026, 18:24' },
  ],
  billing: [
    { id: 'ST-2026-1208', name: 'Aarav Mehta', contact: '•••• 4829', card: '₹12,480 · Due 24 Dec', status: 'Generated', date: '01 Dec 2026' },
    { id: 'ST-2026-1207', name: 'Dev Malhotra', contact: '•••• 2684', card: '₹31,200 · Due 27 Dec', status: 'Generated', date: '03 Dec 2026' },
    { id: 'ST-2026-1206', name: 'Sana Iqbal', contact: '•••• 9142', card: '₹68,750 · Due 29 Dec', status: 'Generated', date: '04 Dec 2026' },
  ],
  'overdue-charges': [
    { id: 'OD-1082', name: 'Nikhil Verma', contact: '•••• 1127 · 12 days overdue', card: '₹18,420 due', status: 'Overdue', date: '26 Nov 2026' },
    { id: 'OD-1081', name: 'Priya Shah', contact: '•••• 9071 · 5 days overdue', card: '₹6,850 due', status: 'Reminder sent', date: '03 Dec 2026' },
    { id: 'OD-1080', name: 'Aarav Mehta', contact: '•••• 4829 · Due in 16 days', card: '₹12,480 due', status: 'Upcoming', date: '24 Dec 2026' },
  ],
  disputes: [
    { id: 'DSP-3091', name: 'Dev Malhotra', contact: 'Reliance Digital · Card not present', card: '₹18,499', status: 'Open', date: '08 Dec 2026' },
    { id: 'DSP-3090', name: 'Priya Shah', contact: 'Metro Shoes · Duplicate charge', card: '₹3,200', status: 'In review', date: '07 Dec 2026' },
    { id: 'DSP-3089', name: 'Aarav Mehta', contact: 'Online merchant · Refund pending', card: '₹2,450', status: 'Resolved', date: '05 Dec 2026' },
  ],
  'employee-management': [
    { id: 'EMP-0041', name: 'Ananya Bose', contact: 'ananya.bose@btcard.test', card: 'Risk Analyst', status: 'Active', date: '12 Aug 2026' },
    { id: 'EMP-0038', name: 'Rahul Menon', contact: 'rahul.menon@btcard.test', card: 'KYC Reviewer', status: 'Active', date: '04 Jul 2026' },
    { id: 'EMP-0029', name: 'Neha Kulkarni', contact: 'neha.k@btcard.test', card: 'Operations Admin', status: 'Active', date: '21 Mar 2026' },
  ],
};

export const dashboardMetrics = [
  { label: 'Total customers', value: '24,891', change: '+8.2%', icon: 'UsersRound', tone: 'blue' },
  { label: 'Active cards', value: '18,406', change: '+5.4%', icon: 'CreditCard', tone: 'purple' },
  { label: 'Outstanding balance', value: '₹8.42 Cr', change: 'Across all accounts', icon: 'WalletCards', tone: 'green' },
  { label: 'Pending applications', value: '128', change: '36 need attention', icon: 'FileClock', tone: 'amber' },
];
