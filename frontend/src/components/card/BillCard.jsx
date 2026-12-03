import { Clock3, LockKeyhole, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

function BillCard({ account, balance, onPay, onStatement }) {
  const isPaid = balance === 0;
  const noStatement = !account.hasStatement;

  return (
    <section className="bill-card" aria-labelledby="bill-heading">
      <div className="bill-heading-row">
        <div>
          <p className="eyebrow">YOUR NEXT PAYMENT</p>
          <h2 id="bill-heading">Monthly bill</h2>
        </div>
        <span className={`due-status${isPaid ? ' due-status-paid' : ''}`}><span /> {noStatement ? 'No bill due' : isPaid ? 'Paid this cycle' : 'Due soon'}</span>
      </div>
      <div className="bill-amount">{formatCurrency(balance)}</div>
      <div className="bill-meta">
        <span><Clock3 size={15} /> Due {account.dueDate}</span>
        <span>Minimum due <strong>{formatCurrency(Math.min(account.minimumDue, balance))}</strong></span>
      </div>
      <div className="bill-divider" />
      <div className="bill-actions">
        <button className="button-primary" onClick={onPay} disabled={isPaid}>{noStatement ? 'No amount due' : isPaid ? 'All paid' : 'Pay bill'} {!isPaid && <ArrowRight size={16} />}</button>
        <button className="button-secondary" onClick={onStatement}>View statement</button>
      </div>
      <p className="bill-footnote"><LockKeyhole size={12} /> Your payments are protected and secure</p>
    </section>
  );
}

export default BillCard;
