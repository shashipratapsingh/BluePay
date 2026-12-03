import { formatCurrency } from '../../utils/formatCurrency.js';

function CreditCardVisual({ availableCredit, creditLimit, name, cardNumber }) {
  const availablePercent = Math.min((availableCredit / creditLimit) * 100, 100);

  return (
    <div className="credit-card-visual">
      <div className="card-glow card-glow-one" />
      <div className="card-glow card-glow-two" />
      <div className="credit-card-top">
        <div className="card-chip"><span /><span /><span /><span /></div>
        <span className="card-network">VISA</span>
      </div>
      <div className="card-balance-label">AVAILABLE CREDIT</div>
      <div className="card-balance">{formatCurrency(availableCredit)}</div>
      <div className="card-progress"><span style={{ width: `${availablePercent}%` }} /></div>
      <div className="card-progress-label"><span>{Math.round(availablePercent)}% available</span><span>Limit {formatCurrency(creditLimit)}</span></div>
      <div className="card-bottom">
        <span className="card-holder">{name.toUpperCase()}</span>
        <span className="card-number">{cardNumber}</span>
      </div>
    </div>
  );
}

export default CreditCardVisual;
