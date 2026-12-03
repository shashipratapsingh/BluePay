import { ArrowRight, CreditCard, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

function AvailableCreditModal({ account, name, balance, onClose }) {
  const availableCredit = Math.max(account.creditLimit - balance, 0);

  return (
    <div className="modal-backdrop credit-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card available-credit-modal" role="dialog" aria-modal="true" aria-labelledby="credit-modal-heading">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        <div className="available-credit-icon"><CreditCard size={22} /></div>
        <p className="eyebrow">YOUR CARD AT A GLANCE</p>
        <h2 id="credit-modal-heading">Welcome, {name}</h2>
        <p className="modal-description">{account.hasStatement ? 'Here’s the credit you have available to use on your Horizon card.' : 'Your new card is ready to use. Here are your card details and available credit.'}</p>
        <div className="welcome-card-summary">
          <div><strong>{account.cardName}</strong><span>{account.cardNumber}</span></div>
          <span className="welcome-card-status">{account.cardStatus}</span>
        </div>
        <div className="available-credit-total">
          <span>Remaining available credit</span>
          <strong>{formatCurrency(availableCredit)}</strong>
          <div className="available-credit-track"><span style={{ width: `${(availableCredit / account.creditLimit) * 100}%` }} /></div>
        </div>
        <div className="credit-modal-summary">
          <div><span>Total credit limit</span><strong>{formatCurrency(account.creditLimit)}</strong></div>
          <div><span>Current outstanding</span><strong>{formatCurrency(balance)}</strong></div>
        </div>
        <button className="button-primary modal-submit" onClick={onClose}>Go to my account <ArrowRight size={16} /></button>
      </section>
    </div>
  );
}

export default AvailableCreditModal;
