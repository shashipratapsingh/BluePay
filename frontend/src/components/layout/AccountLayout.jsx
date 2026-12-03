import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Check } from 'lucide-react';
import { defaultCustomer } from '../../data/creditCardData.js';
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

  const handlePurchase = (merchant, amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice('Payment declined. Enter a valid amount.');
      return false;
    }

    const availableCredit = customerAccount.creditLimit - balanceRef.current;
    if (amount > availableCredit) {
      setNotice(`Payment declined. Available credit is ${formatCurrency(availableCredit)}.`);
      return false;
    }

    balanceRef.current += amount;
    setBalance(balanceRef.current);
    setTransactions((currentTransactions) => [{
      id: `qr-${Date.now()}`,
      merchant,
      category: 'QR payment',
      date: 'Just now',
      amount: -amount,
      icon: 'shopping',
      tone: 'lavender',
    }, ...currentTransactions]);
    setNotice(`Demo payment of ${formatCurrency(amount)} at ${merchant} approved.`);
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
