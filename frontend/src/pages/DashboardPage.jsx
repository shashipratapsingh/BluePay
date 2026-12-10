import { useState } from 'react';
import { ArrowDownLeft, ArrowRight, ChevronDown, MoreHorizontal } from 'lucide-react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import BillCard from '../components/card/BillCard.jsx';
import CreditCardVisual from '../components/card/CreditCardVisual.jsx';
import TransactionList from '../components/activity/TransactionList.jsx';
import Journey from '../components/journey/Journey.jsx';
import FeatureGrid from '../components/journey/FeatureGrid.jsx';
import PaymentModal from '../components/payment/PaymentModal.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import useAuth from '../contexts/useAuth.js';

function DashboardPage() {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const navigate = useNavigate();
  const { account, balance, billingSummary, cardJourney, paymentAccounts, transactions, onPayment } = useOutletContext();
  const { user } = useAuth();
  const availableCredit = account.creditLimit - balance;

  const handlePayment = (source, amount) => {
    onPayment(source, amount);
    setPaymentOpen(false);
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">TUESDAY, 01 DECEMBER 2026 <span className="date-sparkle">✳</span></p>
          <h1>Good morning, {user?.name?.split(' ')[0] ?? account.name}<span>.</span></h1>
          <p className="welcome-subtitle">Here’s your card at a glance. You’re right where you need to be.</p>
        </div>
        <div className="account-pill"><span className="account-pill-dot" /> {account.cardStatus} <ChevronDown size={14} /></div>
      </section>

      <section className="overview-grid" aria-label="Card and bill overview">
        <div className="credit-overview">
          <div className="section-title-row"><div><p className="eyebrow">YOUR CARD</p><h2>{account.cardName}</h2></div><button className="icon-button more-button" aria-label="More card options"><MoreHorizontal size={20} /></button></div>
          <CreditCardVisual availableCredit={availableCredit} cardNumber={account.cardNumber} creditLimit={account.creditLimit} name={account.name} />
          {billingSummary?.totalCharges > 0 && <p className="credit-charge-impact"><span>Balance after bill charges <small>Illustrative</small></span><strong>{formatCurrency(Math.max(availableCredit - billingSummary.totalCharges, 0))}</strong></p>}
          <div className="credit-summary">
            <div><span>Credit limit</span><strong>{formatCurrency(account.creditLimit)}</strong></div>
            <span className="summary-divider" />
            <div><span>Outstanding</span><strong>{formatCurrency(balance)}</strong></div>
            <Link to="/how-it-works" aria-label="Learn how credit works"><ArrowRight size={17} /></Link>
          </div>
        </div>
        <BillCard account={account} balance={balance} billingSummary={billingSummary} onPay={() => setPaymentOpen(true)} onStatement={() => navigate('/statements')} />
      </section>

      <section className="insight-strip">
        <div className="insight-icon"><ArrowDownLeft size={17} /></div>
        {account.hasStatement
          ? <><p><strong>A little payment goes a long way.</strong> Paying your bill by {account.dueDate} helps you avoid applicable late charges.</p><Link to="/how-it-works">See how it works <ArrowRight size={14} /></Link></>
          : <><p><strong>Your new card is ready.</strong> Make your first purchase to get started.</p><Link to="/scan">Scan to pay <ArrowRight size={14} /></Link></>}
      </section>

      <TransactionList items={transactions} />
      <Journey items={cardJourney} />
      <FeatureGrid />
      <footer className="page-footer"><span>Horizon Credit Services</span><span>Use your card with confidence. We’re here if you need us.</span><a href="mailto:support@horizon.example">Get support <ArrowRight size={13} /></a></footer>

      {paymentOpen && <PaymentModal account={account} balance={billingSummary?.totalAmountDue ?? balance} minimumDueAmount={billingSummary?.minimumDueRemaining} onClose={() => setPaymentOpen(false)} onPayment={handlePayment} paymentAccounts={paymentAccounts} />}
    </>
  );
}

export default DashboardPage;
