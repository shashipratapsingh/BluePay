import { ArrowLeft, ArrowRight, ReceiptText } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { formatCurrency } from '../utils/formatCurrency.js';

function StatementsPage() {
  const { account, balance } = useOutletContext();
  const paymentTotal = Math.max(account.outstanding - balance, 0);

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">BILLING & PAYMENTS</p>
          <h1>Statements<span>.</span></h1>
          <p className="welcome-subtitle">Your current statement, amount due, and payment date.</p>
        </div>
      </section>
      <section className="panel statement-page" aria-labelledby="statement-heading">
        <div className="panel-heading">
          <div><p className="eyebrow">STATEMENT OVERVIEW</p><h2 id="statement-heading">Billing cycle ending {account.statementDate}</h2></div>
          <span className="feature-icon"><ReceiptText size={18} /></span>
        </div>
        <div className="statement-summary">
          <div><span>Purchases this cycle</span><strong>{formatCurrency(account.outstanding)}</strong></div>
          <div><span>Minimum amount due</span><strong>{formatCurrency(Math.min(account.minimumDue, balance))}</strong></div>
          <div><span>Payment due date</span><strong>{account.dueDate}</strong></div>
          <div><span>Payments & refunds</span><strong>{formatCurrency(paymentTotal)}</strong></div>
          <div><span>Applicable charges & interest</span><strong>{formatCurrency(account.chargesAndInterest)}</strong></div>
          <div><span>Total amount due</span><strong>{formatCurrency(balance)}</strong></div>
        </div>
        <p className="statement-note">{account.hasStatement ? 'Paying your full balance by the due date helps you avoid applicable interest charges. Refer to your card terms for details.' : 'Your first statement will be available after you start using your card.'}</p>
        <div className="statement-page-actions">
          <Link className="button-secondary" to="/"><ArrowLeft size={15} /> Back to overview</Link>
          <Link className="button-primary" to="/">Back to card overview <ArrowRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}

export default StatementsPage;
