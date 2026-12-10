import { Clock3, LockKeyhole, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

function BillCard({ account, balance, billingSummary, onPay, onStatement }) {
  const totalDue = billingSummary?.totalAmountDue ?? balance;
  const minimumDue = billingSummary?.minimumDueRemaining ?? Math.min(account.minimumDue, balance);
  const isPaid = totalDue === 0;
  const noStatement = !account.hasStatement;

  return (
    <section className="bill-card" aria-labelledby="bill-heading">
      <div className="bill-heading-row">
        <div>
          <p className="eyebrow">YOUR NEXT PAYMENT</p>
          <h2 id="bill-heading">Monthly bill</h2>
        </div>
        <span className={`due-status${isPaid ? ' due-status-paid' : billingSummary?.isOverdue ? ' due-status-overdue' : ''}`}><span /> {noStatement ? 'No bill due' : isPaid ? 'Paid this cycle' : billingSummary?.isOverdue ? 'Overdue' : 'Due soon'}</span>
      </div>
      <div className="bill-amount">{formatCurrency(totalDue)}</div>
      {billingSummary?.totalCharges > 0 && <p className="bill-charge-breakdown">Includes {formatCurrency(billingSummary.totalCharges)} estimated interest, late fee and GST.</p>}
      <div className="bill-meta">
        <span><Clock3 size={15} /> Due {account.dueDate}</span>
        <span>Minimum due <strong>{formatCurrency(minimumDue)}</strong></span>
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
