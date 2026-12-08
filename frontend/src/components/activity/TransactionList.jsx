import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { transactions as sampleTransactions } from '../../data/creditCardData.js';
import { formatCurrency, formatCurrencyPrecise } from '../../utils/formatCurrency.js';
import Icon from '../Icon.jsx';

function TransactionList({ items = sampleTransactions, showAllLink = true }) {
  return (
    <section className="panel transactions-panel" id="activity" aria-labelledby="transactions-heading">
      <div className="panel-heading">
        <div><p className="eyebrow">YOUR SPENDING</p><h2 id="transactions-heading">Recent activity</h2></div>
        {showAllLink && <Link to="/activity" className="text-link">All transactions <ArrowRight size={15} /></Link>}
      </div>
      <div className="transaction-list">
        {items.length > 0
          ? items.map((transaction) => (
            <div className="transaction-row" key={transaction.id}>
              <div className={`transaction-icon icon-${transaction.tone}`}><Icon name={transaction.icon} size={19} strokeWidth={1.8} /></div>
              <div className="transaction-details"><strong>{transaction.merchant}</strong><span>{transaction.category} <i /> {transaction.date}</span></div>
              <div className="transaction-amount">
                {Number.isFinite(transaction.transactionCharge) && Number.isFinite(transaction.paymentAmount) ? (
                  <>
                    <span className="transaction-amount-breakdown">{formatCurrency(transaction.paymentAmount)} + {formatCurrencyPrecise(transaction.transactionCharge)} <small>(Tr.c)</small></span>
                    <small className="transaction-total-debit">Total {formatCurrencyPrecise(Math.abs(transaction.amount))}</small>
                  </>
                ) : (
                  <>{formatCurrency(Math.abs(transaction.amount))}<small>Approved</small></>
                )}
              </div>
            </div>
          ))
          : <p className="empty-activity">No card activity yet. <Link to="/scan" className="text-link">Scan to pay <ArrowRight size={13} /></Link></p>}
      </div>
    </section>
  );
}

export default TransactionList;
