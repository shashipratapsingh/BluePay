import { useState } from 'react';
import { ArrowRight, Building2, ChevronDown, Landmark, LockKeyhole, ScanLine, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import DemoQrCode from './DemoQrCode.jsx';

function PaymentModal({ account, balance, minimumDueAmount, onClose, onPayment, paymentAccounts }) {
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentType, setPaymentType] = useState('full');
  const [customAmount, setCustomAmount] = useState('');
  const [selectedUpiId, setSelectedUpiId] = useState(paymentAccounts.upi[0].id);
  const [selectedNetBank, setSelectedNetBank] = useState(paymentAccounts.netBanking[0]);
  const [bankAccountMode, setBankAccountMode] = useState('linked');
  const [selectedBankAccountId, setSelectedBankAccountId] = useState(paymentAccounts.bank[0].id);
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [debitAuthorized, setDebitAuthorized] = useState(false);

  const minimumPayment = Math.min(minimumDueAmount ?? account.minimumDue, balance);
  const paymentAmount = paymentType === 'minimum'
    ? minimumPayment
    : paymentType === 'custom'
      ? Number(customAmount)
      : balance;
  const isValidPayment = Number.isFinite(paymentAmount) && paymentAmount > 0 && paymentAmount <= balance;
  const selectedUpi = paymentAccounts.upi.find((upi) => upi.id === selectedUpiId);
  const selectedBankAccount = paymentAccounts.bank.find((bank) => bank.id === selectedBankAccountId);
  const isValidBankDetails = accountHolder.trim().length > 1
    && /^\d{9,18}$/.test(accountNumber)
    && /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifsc);
  const canSubmit = isValidPayment && (
    paymentMethod === 'UPI'
      ? Boolean(selectedUpi)
      : paymentMethod === 'Net banking'
        ? Boolean(selectedNetBank)
        : bankAccountMode === 'linked'
          ? Boolean(selectedBankAccount && debitAuthorized)
          : Boolean(isValidBankDetails && debitAuthorized)
  );

  const submitDemoPayment = () => {
    const source = paymentMethod === 'UPI'
      ? `UPI · ${selectedUpi.address}`
      : paymentMethod === 'Net banking'
        ? `Net banking · ${selectedNetBank}`
        : bankAccountMode === 'linked'
          ? `${selectedBankAccount.bank} · ${selectedBankAccount.number}`
          : `Bank account · ${accountNumber.slice(-4)}`;
    onPayment(source, paymentAmount);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="payment-modal-heading">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        <div className="modal-icon"><LockKeyhole size={21} /></div>
        <p className="eyebrow">SECURE PAYMENT</p>
        <h2 id="payment-modal-heading">Pay your bill</h2>
        <p className="modal-description">Choose how you’d like to pay. This is a demo payment and won’t process a real transaction.</p>
        <div className="payment-total"><span>Total amount due</span><strong>{formatCurrency(balance)}</strong></div>

        <fieldset className="payment-choices">
          <legend>Choose an amount</legend>
          <button type="button" className={`payment-choice${paymentType === 'full' ? ' payment-choice-active' : ''}`} onClick={() => setPaymentType('full')} aria-pressed={paymentType === 'full'}>
            <span className="choice-radio" /><span className="choice-copy"><strong>Full amount</strong><small>Pay your statement balance</small></span><b>{formatCurrency(balance)}</b>
          </button>
          <button type="button" className={`payment-choice${paymentType === 'minimum' ? ' payment-choice-active' : ''}`} onClick={() => setPaymentType('minimum')} aria-pressed={paymentType === 'minimum'}>
            <span className="choice-radio" /><span className="choice-copy"><strong>Minimum due</strong><small>Remaining balance may incur interest</small></span><b>{formatCurrency(minimumPayment)}</b>
          </button>
          <button type="button" className={`payment-choice${paymentType === 'custom' ? ' payment-choice-active' : ''}`} onClick={() => setPaymentType('custom')} aria-pressed={paymentType === 'custom'}>
            <span className="choice-radio" /><span className="choice-copy"><strong>Other amount</strong><small>Make a partial payment</small></span>
          </button>
        </fieldset>

        {paymentType === 'custom' && (
          <label className="field-label amount-label" htmlFor="custom-amount">Payment amount (₹)
            <input id="custom-amount" className="amount-input" type="number" min="1" max={balance} value={customAmount} onChange={(event) => setCustomAmount(event.target.value)} placeholder="Enter an amount" />
          </label>
        )}
        {paymentType !== 'full' && balance > paymentAmount && (
          <p className="partial-payment-note">The remaining {formatCurrency(Math.max(balance - (isValidPayment ? paymentAmount : 0), 0))} may be subject to applicable finance charges under your card terms.</p>
        )}
        {paymentType === 'custom' && !isValidPayment && <p className="input-error">Enter an amount from ₹1 up to {formatCurrency(balance)}.</p>}

        <fieldset className="payment-methods">
          <legend>Pay with</legend>
          <div className="payment-method-grid">
            {[
              { name: 'UPI', IconComponent: ScanLine },
              { name: 'Net banking', IconComponent: Landmark },
              { name: 'Bank account', IconComponent: Building2 },
            ].map(({ name, IconComponent }) => (
              <button type="button" className={`payment-method${paymentMethod === name ? ' payment-method-active' : ''}`} key={name} onClick={() => setPaymentMethod(name)} aria-pressed={paymentMethod === name}>
                <IconComponent size={16} /><span>{name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {paymentMethod === 'UPI' && (
          <section className="method-details" aria-label="UPI payment details">
            <p className="method-title">Choose a UPI account</p>
            <div className="upi-account-list">
              {paymentAccounts.upi.map((upi) => (
                <button type="button" className={`upi-account${selectedUpiId === upi.id ? ' upi-account-active' : ''}`} key={upi.id} onClick={() => setSelectedUpiId(upi.id)} aria-pressed={selectedUpiId === upi.id}>
                  <span className="choice-radio" /><span className="choice-copy"><strong>{upi.label}</strong><small>{upi.address}</small></span><span className="upi-provider">{upi.provider}</span>
                </button>
              ))}
            </div>
            {selectedUpi && (
              <div className="qr-payment-card">
                <DemoQrCode seed={`${selectedUpi.address}-${paymentAmount}`} />
                <div className="qr-payment-copy">
                  <span className="qr-badge"><ScanLine size={12} /> QR PREVIEW</span>
                  <strong>Scan to pay with UPI</strong>
                  <span>{formatCurrency(paymentAmount)} · {selectedUpi.address}</span>
                  <small>Demo QR only — it cannot process a real payment.</small>
                </div>
              </div>
            )}
            <button className="button-primary modal-submit" disabled={!canSubmit} onClick={submitDemoPayment}>Confirm demo UPI payment <ArrowRight size={16} /></button>
          </section>
        )}

        {paymentMethod === 'Net banking' && (
          <section className="method-details" aria-label="Net banking payment details">
            <label className="field-label" htmlFor="net-banking-bank">Select your bank</label>
            <div className="select-wrap"><select id="net-banking-bank" value={selectedNetBank} onChange={(event) => setSelectedNetBank(event.target.value)}>{paymentAccounts.netBanking.map((bank) => <option key={bank}>{bank}</option>)}</select><ChevronDown size={16} /></div>
            <div className="secure-redirect-note"><LockKeyhole size={17} /><span><strong>Secure bank sign-in</strong><small>You’ll authenticate on your bank’s secure page. We never ask for your banking password here.</small></span></div>
            <p className="method-demo-note">Demo only — this prototype won’t redirect to a bank or process a payment.</p>
            <button className="button-primary modal-submit" disabled={!canSubmit} onClick={submitDemoPayment}>Continue with {selectedNetBank} <ArrowRight size={16} /></button>
          </section>
        )}

        {paymentMethod === 'Bank account' && (
          <section className="method-details" aria-label="Bank account payment details">
            {bankAccountMode === 'linked' ? (
              <>
                <p className="method-title">Choose a linked account</p>
                <div className="linked-account-list">
                  {paymentAccounts.bank.map((bank) => (
                    <button type="button" className={`linked-account${selectedBankAccountId === bank.id ? ' linked-account-active' : ''}`} key={bank.id} onClick={() => setSelectedBankAccountId(bank.id)} aria-pressed={selectedBankAccountId === bank.id}>
                      <span className="bank-avatar"><Building2 size={16} /></span><span className="choice-copy"><strong>{bank.bank}</strong><small>{bank.label} · {bank.type} {bank.number}</small></span><span className="choice-radio" />
                    </button>
                  ))}
                </div>
                <button type="button" className="add-account-link" onClick={() => setBankAccountMode('new')}>+ Use a different bank account</button>
              </>
            ) : (
              <>
                <div className="add-account-heading"><p className="method-title">Add account details</p><button type="button" className="back-to-accounts" onClick={() => setBankAccountMode('linked')}>Use a linked account</button></div>
                <label className="field-label" htmlFor="account-holder">Name on account
                  <input id="account-holder" className="payment-input" value={accountHolder} onChange={(event) => setAccountHolder(event.target.value)} autoComplete="name" placeholder="As shown on your bank account" />
                </label>
                <div className="account-fields-row">
                  <label className="field-label" htmlFor="account-number">Account number
                    <input id="account-number" className="payment-input" value={accountNumber} onChange={(event) => setAccountNumber(event.target.value.replace(/\D/g, '').slice(0, 18))} inputMode="numeric" autoComplete="off" placeholder="9–18 digits" />
                  </label>
                  <label className="field-label" htmlFor="account-ifsc">IFSC
                    <input id="account-ifsc" className="payment-input" value={ifsc} onChange={(event) => setIfsc(event.target.value.toUpperCase().slice(0, 11))} autoComplete="off" placeholder="HDFC0001234" />
                  </label>
                </div>
              </>
            )}
            <label className="debit-consent"><input type="checkbox" checked={debitAuthorized} onChange={(event) => setDebitAuthorized(event.target.checked)} /><span>I authorize a one-time debit for this bill payment.</span></label>
            <p className="method-demo-note">Demo only — account details are not saved and no real payment is processed.</p>
            <button className="button-primary modal-submit" disabled={!canSubmit} onClick={submitDemoPayment}>{bankAccountMode === 'linked' ? `Pay from ${selectedBankAccount?.number ?? 'account'}` : 'Pay from this account'} <ArrowRight size={16} /></button>
          </section>
        )}
      </section>
    </div>
  );
}

export default PaymentModal;
