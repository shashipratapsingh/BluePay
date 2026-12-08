import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Check } from 'lucide-react';
import { defaultCustomer, demoCustomers } from '../../data/creditCardData.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import AvailableCreditModal from '../card/AvailableCreditModal.jsx';
import useAuth from '../../contexts/useAuth.js';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import MobileBottomNav from './MobileBottomNav.jsx';

function AccountLayout() {
  const { user, showCreditPopup, consumeCreditPopup } = useAuth();
  const customer = user?.account ? user : defaultCustomer;
  const { account: customerAccount } = customer;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [balance, setBalance] = useState(customerAccount.outstanding);
  const balanceRef = useRef(customerAccount.outstanding);
  const [transactions, setTransactions] = useState(customer.transactions);
  const [notice, setNotice] = useState('');
  const profitTransactions = demoCustomers.flatMap((demoCustomer) => {
    const userTransactions = demoCustomer.id === customer.id ? transactions : demoCustomer.transactions;
    return userTransactions.map((transaction) => ({
      ...transaction,
      id: `${demoCustomer.id}-${transaction.id}`,
      userId: demoCustomer.id,
      userName: demoCustomer.name,
      cardName: demoCustomer.account.cardName,
      cardNumber: demoCustomer.account.cardNumber,
      fromUpiId: transaction.fromUpiId || demoCustomer.paymentAccounts.upi[0]?.address || '—',
      toUpiId: transaction.toUpiId || transaction.merchant,
      transactionAmount: Math.abs(transaction.paymentAmount ?? transaction.amount),
      transactionCharge: transaction.transactionCharge ?? 0,
      totalDebit: Math.abs(transaction.amount),
    }));
  });

  useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = window.setTimeout(() => setNotice(''), 4500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const handlePayment = (source, amount) => {
    balanceRef.current = Math.max(0, balanceRef.current - amount);
    setBalance(balanceRef.current);
    setNotice(`Payment of ${formatCurrency(amount)} via ${source} was successful.`);
  };

  const handlePurchase = (merchant, amount, transactionCharge = 0, transactionDetails = {}) => {
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(transactionCharge) || transactionCharge < 0) {
      setNotice('Payment declined. Enter a valid amount.');
      return false;
    }

    const totalDebit = amount + transactionCharge;
    const availableCredit = customerAccount.creditLimit - balanceRef.current;
    if (!Number.isFinite(totalDebit) || totalDebit > availableCredit) {
      setNotice(`Payment declined. Available credit is ${formatCurrency(availableCredit)}.`);
      return false;
    }

    balanceRef.current += totalDebit;
    setBalance(balanceRef.current);
    setTransactions((currentTransactions) => [{
      id: `qr-${Date.now()}`,
      merchant,
      category: 'QR payment',
      date: 'Just now',
      amount: -totalDebit,
      paymentAmount: amount,
      transactionCharge,
      fromUpiId: transactionDetails.fromUpiId,
      toUpiId: transactionDetails.toUpiId,
      transactionId: transactionDetails.transactionId,
      createdAt: transactionDetails.createdAt ?? new Date().toISOString(),
      icon: 'shopping',
      tone: 'lavender',
    }, ...currentTransactions]);
    setNotice(`Demo payment of ${formatCurrency(totalDebit)} at ${merchant} approved.`);
    return true;
  };

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="dashboard-content"><Outlet context={{
          account: customerAccount,
          alerts: customer.alerts,
          balance,
          cardJourney: customer.cardJourney,
          paymentAccounts: customer.paymentAccounts,
          transactions,
          profitTransactions,
          onPayment: handlePayment,
          onPurchase: handlePurchase,
        }} /></div>
      </main>
      <MobileBottomNav />
      {notice && <div className="toast" role="status"><span><Check size={16} /></span>{notice}</div>}
      {showCreditPopup && <AvailableCreditModal account={customerAccount} name={user?.name?.split(' ')[0] ?? customerAccount.name} balance={balance} onClose={consumeCreditPopup} />}
    </div>
  );
}

export default AccountLayout;
