import { ArrowRight, CalendarClock, CreditCard, PartyPopper, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

function AvailableCreditModal({ account, name, balance, billingSummary, isNewCustomer = false, onClose }) {
  const availableCredit = Math.max(account.creditLimit - balance, 0);
  const minimumDue = Math.min(account.minimumDue, balance);
  const creditUsedPercent = account.creditLimit > 0 ? Math.min((balance / account.creditLimit) * 100, 100) : 0;

  return (
    <div className="modal-backdrop credit-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card available-credit-modal" role="dialog" aria-modal="true" aria-labelledby="credit-modal-heading">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        <div className="available-credit-icon">{isNewCustomer ? <PartyPopper size={22} /> : <CreditCard size={22} />}</div>
        <p className="eyebrow">{isNewCustomer ? 'YOUR BT CREDIT CARD ACCOUNT' : 'ACCOUNT UPDATE'}</p>
        <h2 id="credit-modal-heading">{isNewCustomer ? `Congratulations, ${name}!` : `Welcome back, ${name}`}</h2>
        <p className="modal-description">{isNewCustomer ? 'Your account is set up. Here are your card details and available credit.' : 'Here is your latest card and payment summary.'}</p>

        <div className="welcome-card-summary">
          <div><strong>{account.cardName}</strong><span>{account.cardNumber}</span></div>
          <span className="welcome-card-status">{account.cardStatus}</span>
        </div>
        <div className="available-credit-total">
          <span>Remaining available credit</span>
          <strong>{formatCurrency(availableCredit)}</strong>
          <div className="available-credit-track"><span style={{ width: `${100 - creditUsedPercent}%` }} /></div>
        </div>
        <div className="credit-modal-summary">
          <div><span>Total credit limit</span><strong>{formatCurrency(account.creditLimit)}</strong></div>
          {!isNewCustomer && <div><span>Outstanding balance</span><strong>{formatCurrency(balance)}</strong></div>}
        </div>

        {!isNewCustomer && account.hasStatement && <div className="welcome-due-reminder"><CalendarClock size={18} /><div><strong>Payment due {account.dueDate}</strong><span>Amount due {formatCurrency(billingSummary?.totalAmountDue ?? balance)} · Minimum due {formatCurrency(billingSummary?.minimumDueRemaining ?? minimumDue)}</span><small>Please pay by the due date shown on your statement.</small></div></div>}
        {!isNewCustomer && !account.hasStatement && <div className="welcome-no-due">No payment is due yet. Your first due date will appear after your statement is generated.</div>}

        <button className="button-primary modal-submit" onClick={onClose}>{isNewCustomer ? 'Continue to my account' : 'View my account'} <ArrowRight size={16} /></button>
      </section>
    </div>
  );
}

export default AvailableCreditModal;
