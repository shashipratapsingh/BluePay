import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Check, CircleAlert, Copy, ImagePlus, ScanLine, Share2, ShieldCheck } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { demoCardPin } from '../data/demoPaymentData.js';
import { formatCurrency, formatCurrencyPrecise } from '../utils/formatCurrency.js';

const scannerElementId = 'credit-card-qr-reader';
const transactionChargeRate = 0.0004;

function calculateTransactionFee(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * transactionChargeRate * 100) / 100;
}

function createTransactionId() {
  const digits = new Uint8Array(12);
  window.crypto.getRandomValues(digits);
  digits[0] = (digits[0] % 9) + 1;
  return Array.from(digits, (digit) => digit % 10).join('');
}

async function stopAndClearScanner(scanner) {
  if (scanner.isScanning) await scanner.stop();
  scanner.clear();
}

function getCameraErrorMessage(error) {
  const message = typeof error === 'string' ? error : error?.message ?? '';
  const name = error?.name ?? '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || /permission denied|notallowederror/i.test(message)) {
    return 'Camera permission was denied. Allow camera access or choose a QR image from your device.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || /no camera|notfounderror/i.test(message)) {
    return 'No camera was found on this device. Choose a QR image from your device instead.';
  }
  if (!window.isSecureContext) {
    return 'Camera access on mobile browsers requires HTTPS. You can scan an image from your device instead.';
  }
  return 'The camera could not be opened. Check browser permissions and try again.';
}

function parseUpiQr(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return { error: 'This QR code is not a valid payment code.' };
  }

  if (url.protocol !== 'upi:') {
    return { error: 'Only UPI payment QR codes are supported in this demo.' };
  }

  const upiId = url.searchParams.get('pa');
  const payee = url.searchParams.get('pn') || upiId;
  const currency = url.searchParams.get('cu');
  const remarks = url.searchParams.get('tn')?.trim() || 'QR merchant payment';

  if (!upiId || !payee) return { error: 'This QR code is missing payment details.' };
  if (currency && currency !== 'INR') return { error: 'Only INR payments are supported.' };

  return { upiId, payee, remarks };
}

function ScanPage() {
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [imageScanning, setImageScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [rawQr, setRawQr] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [requiresPin, setRequiresPin] = useState(false);
  const [cardPin, setCardPin] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [shareMessage, setShareMessage] = useState('');
  const [transactionIdCopyMessage, setTransactionIdCopyMessage] = useState('');
  const scannerRef = useRef(null);
  const scannerSessionRef = useRef(0);
  const scannerStartingRef = useRef(false);
  const qrHandledRef = useRef(false);
  const mountedRef = useRef(false);
  const imageInputRef = useRef(null);
  const { account, balance, onPurchase, paymentAccounts } = useOutletContext();
  const availableCredit = Math.max(account.creditLimit - balance, 0);
  const scannedPayment = rawQr ? parseUpiQr(rawQr) : null;
  const amount = Number(manualAmount);
  const transactionFee = calculateTransactionFee(amount);
  const totalDebit = amount + transactionFee;
  const validAmount = Number.isFinite(amount) && amount > 0 && totalDebit <= availableCredit;
  const maxPayableAmount = Math.floor((availableCredit / (1 + transactionChargeRate)) * 100) / 100;
  const amountLimitError = Number.isFinite(amount) && amount > 0 && totalDebit > availableCredit
    ? `This amount plus the ${formatCurrencyPrecise(transactionFee)} transaction charge exceeds your available credit of ${formatCurrency(availableCredit)}.`
    : '';

  const acceptScannedQr = useCallback((decodedText) => {
    setRawQr(decodedText);
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentSuccess(null);
    setPaymentError('');
    setShareMessage('');
  }, []);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerSessionRef.current += 1;
    qrHandledRef.current = true;

    if (!scanner) {
      scannerStartingRef.current = false;
      setCameraRunning(false);
      setCameraStarting(false);
      return;
    }

    if (scannerStartingRef.current && !scanner.isScanning) {
      setCameraRunning(false);
      setCameraStarting(false);
      return;
    }

    try {
      await stopAndClearScanner(scanner);
      if (scannerRef.current === scanner) scannerRef.current = null;
      scannerStartingRef.current = false;
      setCameraRunning(false);
      setCameraStarting(false);
    } catch (error) {
      scannerStartingRef.current = false;
      console.error('Unable to stop the QR scanner.', error);
      setCameraError('The camera could not be stopped. Try closing and reopening the scanner.');
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError('');
    setPaymentError('');
    if (scannerStartingRef.current || scannerRef.current?.isScanning) return;

    if (!window.isSecureContext) {
      setCameraError('Camera access on mobile browsers requires HTTPS. You can scan an image from your device instead.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser. Choose a QR image from your device instead.');
      return;
    }

    const sessionId = scannerSessionRef.current + 1;
    scannerSessionRef.current = sessionId;
    scannerStartingRef.current = true;
    qrHandledRef.current = false;
    setCameraStarting(true);
    setRawQr('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentSuccess(null);

    let scanner;
    let scannerLibraryLoaded = false;
    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
      scannerLibraryLoaded = true;
      if (scannerSessionRef.current !== sessionId || !mountedRef.current) return;
      scanner = new Html5Qrcode(scannerElementId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        useBarCodeDetectorIfSupported: false,
        verbose: false,
      });
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const size = Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.72);
            return { width: size, height: size };
          },
        },
        (decodedText) => {
          if (qrHandledRef.current || scannerSessionRef.current !== sessionId) return;
          qrHandledRef.current = true;
          acceptScannedQr(decodedText);
          void stopCamera();
        },
        () => {},
      );

      if (scannerSessionRef.current !== sessionId || !mountedRef.current) {
        if (scannerRef.current === scanner) {
          await stopAndClearScanner(scanner);
          scannerRef.current = null;
          scannerStartingRef.current = false;
        }
        return;
      }

      setCameraRunning(true);
    } catch (error) {
      if (scanner && scannerRef.current === scanner) {
        scannerRef.current = null;
        scannerStartingRef.current = false;
        try {
          scanner.clear();
        } catch (clearError) {
          console.error('Unable to clear the QR scanner after a camera error.', clearError);
        }
      }
      if (scannerSessionRef.current === sessionId && mountedRef.current) {
        setCameraError(scannerLibraryLoaded
          ? getCameraErrorMessage(error)
          : 'The QR scanner could not be loaded. Check your connection and try again.');
      }
    } finally {
      if (scannerSessionRef.current === sessionId) {
        scannerStartingRef.current = false;
        if (mountedRef.current) setCameraStarting(false);
      }
    }
  }, [acceptScannedQr, stopCamera]);

  useEffect(() => {
    mountedRef.current = true;
    const startTimer = window.setTimeout(() => void startCamera(), 0);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(startTimer);
      scannerSessionRef.current += 1;
      const scanner = scannerRef.current;
      if (!scanner || scannerStartingRef.current) return;

      void stopAndClearScanner(scanner)
        .then(() => {
          if (scannerRef.current === scanner) scannerRef.current = null;
        })
        .catch((error) => console.error('Unable to release the QR scanner on page exit.', error));
    };
  }, [startCamera]);

  const handleImageSelection = async (event) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setCameraError('');
    setPaymentError('');
    setImageScanning(true);
    setRawQr('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentSuccess(null);
    let scanner;
    let sessionId;

    try {
      await stopCamera();
      if (scannerRef.current?.isScanning) {
        setCameraError('Stop the camera before scanning an image.');
        return;
      }

      sessionId = scannerSessionRef.current + 1;
      scannerSessionRef.current = sessionId;
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
      if (scannerSessionRef.current !== sessionId || !mountedRef.current) return;

      scanner = new Html5Qrcode(scannerElementId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        useBarCodeDetectorIfSupported: false,
        verbose: false,
      });
      scannerRef.current = scanner;
      const decodedText = await scanner.scanFile(file, false);

      if (scannerSessionRef.current === sessionId && mountedRef.current) acceptScannedQr(decodedText);
    } catch (error) {
      if (mountedRef.current && (sessionId === undefined || scannerSessionRef.current === sessionId)) {
        console.error('Unable to decode the selected QR image.', error);
        setCameraError('No readable QR code was found in that image. Choose a clear image containing a QR code.');
      }
    } finally {
      if (scanner) {
        try {
          scanner.clear();
        } catch (error) {
          console.error('Unable to clear the QR image scanner.', error);
        }
        if (scannerRef.current === scanner) scannerRef.current = null;
      }
      if (mountedRef.current) setImageScanning(false);
    }
  };

  const handleAmountContinue = () => {
    if (!scannedPayment || scannedPayment.error) {
      setPaymentError(scannedPayment?.error ?? 'Scan a UPI payment QR code to continue.');
      return;
    }
    if (!validAmount) {
      setPaymentError(totalDebit > availableCredit
        ? `This amount plus the ${formatCurrencyPrecise(transactionFee)} transaction charge exceeds your available credit of ${formatCurrency(availableCredit)}.`
        : 'Enter a valid payment amount.');
      return;
    }

    setPaymentError('');
    setRequiresPin(true);
  };

  const handlePaymentSubmit = (event) => {
    event.preventDefault();
    setPaymentError('');

    if (!/^\d{6}$/.test(cardPin)) {
      setPaymentError('Enter your 6-digit demo card PIN.');
      return;
    }
    if (cardPin !== demoCardPin) {
      setCardPin('');
      setPaymentError('Incorrect demo PIN. Check the sample PIN below and try again.');
      return;
    }

    if (!onPurchase(scannedPayment.payee, amount, transactionFee)) {
      setPaymentError('Payment declined. Check your available credit and try again.');
      return;
    }

    const paidAt = new Date();
    setPaymentSuccess({
      merchant: scannedPayment.payee,
      amount,
      fee: transactionFee,
      totalDebit,
      feeRecipient: 'Bank account (demo settlement)',
      date: paidAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      transactionId: createTransactionId(),
      toUpiId: scannedPayment.upiId,
      fromUpiId: paymentAccounts?.upi?.[0]?.address || 'Not linked',
      cardName: account.cardName,
      cardNumber: account.cardNumber,
      paymentInstrument: 'Credit card',
      paymentMode: 'UPI QR',
      remarks: scannedPayment.remarks,
    });
    setRequiresPin(false);
    setCardPin('');
    setPaymentError('');
  };

  const handleShareReceipt = async () => {
    const receiptText = [
      'Payment successful',
      `Paid to: ${paymentSuccess.merchant}`,
      `Amount: ${formatCurrencyPrecise(paymentSuccess.amount)}`,
      `Transaction charge (Tr.c): ${formatCurrencyPrecise(paymentSuccess.fee)}`,
      `Total card debit: ${formatCurrencyPrecise(paymentSuccess.totalDebit)}`,
      `Fee recipient: ${paymentSuccess.feeRecipient}`,
      `To UPI ID: ${paymentSuccess.toUpiId}`,
      `From UPI ID: ${paymentSuccess.fromUpiId}`,
      `Debited card: ${paymentSuccess.cardName} ${paymentSuccess.cardNumber}`,
      `Payment instrument: ${paymentSuccess.paymentInstrument}`,
      `Payment mode: ${paymentSuccess.paymentMode}`,
      `Remarks: ${paymentSuccess.remarks}`,
      `Date: ${paymentSuccess.date}`,
      `Transaction ID: ${paymentSuccess.transactionId}`,
    ].join('\n');

    setShareMessage('');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Payment receipt', text: receiptText });
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Unable to share the payment receipt.', error);
          setShareMessage('The receipt could not be shared. Try again.');
        }
      }
      return;
    }

    if (!navigator.clipboard?.writeText) {
      setShareMessage('Sharing is not available in this browser.');
      return;
    }
    try {
      await navigator.clipboard.writeText(receiptText);
      setShareMessage('Receipt copied. You can paste it into a message.');
    } catch (error) {
      console.error('Unable to copy the payment receipt.', error);
      setShareMessage('The receipt could not be copied. Try again.');
    }
  };

  const handleCopyTransactionId = async () => {
    setTransactionIdCopyMessage('');
    if (!navigator.clipboard?.writeText) {
      setTransactionIdCopyMessage('Clipboard access is unavailable in this browser.');
      return;
    }

    try {
      await navigator.clipboard.writeText(paymentSuccess.transactionId);
      setTransactionIdCopyMessage('Transaction ID copied.');
    } catch (error) {
      console.error('Unable to copy the transaction ID.', error);
      setTransactionIdCopyMessage('Could not copy the transaction ID. Try again.');
    }
  };

  const resetScanner = () => {
    setRawQr('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentError('');
    setPaymentSuccess(null);
    setShareMessage('');
    void startCamera();
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">PAY WITH YOUR HORIZON CARD</p>
          <h1>Scan &amp; pay<span>.</span></h1>
          <p className="welcome-subtitle">Scan a merchant QR, enter the amount, and confirm with your demo card PIN.</p>
        </div>
      </section>

      <section className="scan-layout">
        {scannedPayment && !scannedPayment.error ? (
          <section className="panel scan-panel scanned-payment-panel" aria-labelledby="scanned-payment-heading">
            <div className="panel-heading"><div><p className="eyebrow">QR CODE DETECTED</p><h2 id="scanned-payment-heading">{requiresPin ? 'Enter card PIN' : 'Review and pay'}</h2></div><span className="scan-verified"><Check size={14} /> UPI</span></div>
            <div className="scanned-merchant"><span className="merchant-avatar">{scannedPayment.payee.slice(0, 1).toUpperCase()}</span><div><strong>{scannedPayment.payee}</strong><small>{scannedPayment.upiId}</small></div></div>
            {requiresPin ? (
              <>
                <div className="scanned-amount"><span>To merchant</span><strong>{formatCurrencyPrecise(amount)}</strong></div>
                <div className="scan-fee-breakdown" aria-label="Payment amount breakdown">
                  <div><span>Transaction charge (Tr.c · 0.04%)</span><strong>{formatCurrencyPrecise(transactionFee)}</strong></div>
                  <div className="scan-total-debit"><span>Total card debit</span><strong>{formatCurrencyPrecise(totalDebit)}</strong></div>
                  <small>Transaction charge is allocated to a bank account in this demo.</small>
                </div>
                <form className="scan-pin-form" onSubmit={handlePaymentSubmit}>
                  <label className="field-label" htmlFor="card-pin">6-digit demo card PIN
                    <input id="card-pin" className="payment-input scan-pin-input" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={cardPin} onChange={(event) => { setCardPin(event.target.value.replace(/\D/g, '').slice(0, 6)); setPaymentError(''); }} placeholder="Enter 6-digit PIN" />
                  </label>
                  <p className="scan-pin-demo">Demo PIN: <strong>{demoCardPin}</strong>. Never enter your real card PIN in this prototype.</p>
                  {paymentError && <p className="scan-error" role="alert"><CircleAlert size={15} />{paymentError}</p>}
                  <div className="scan-pin-actions">
                    <button className="button-secondary" type="button" onClick={() => { setRequiresPin(false); setCardPin(''); setPaymentError(''); }}>Back</button>
                    <button className="button-primary" type="submit"><span>Pay {formatCurrencyPrecise(totalDebit)}</span><ArrowRight size={15} /></button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <label className="field-label scan-amount-label" htmlFor="scan-amount">Payment amount (₹)
                  <input id="scan-amount" className="payment-input" type="number" min="1" max={maxPayableAmount} value={manualAmount} onChange={(event) => { setManualAmount(event.target.value); setPaymentError(''); }} placeholder="Enter the amount" />
                </label>
                <p className="scan-impact-note">Available credit: {formatCurrency(availableCredit)}. A 0.04% transaction charge (Tr.c) is added to your card debit.</p>
                {amount > 0 && Number.isFinite(amount) && (
                  <div className="scan-fee-breakdown" aria-label="Payment amount breakdown">
                    <div><span>To merchant</span><strong>{formatCurrencyPrecise(amount)}</strong></div>
                    <div><span>Transaction charge (Tr.c · 0.04%)</span><strong>{formatCurrencyPrecise(transactionFee)}</strong></div>
                    <div className="scan-total-debit"><span>Total card debit</span><strong>{formatCurrencyPrecise(totalDebit)}</strong></div>
                    <small>Transaction charge is allocated to a bank account in this demo.</small>
                  </div>
                )}
                {(paymentError || amountLimitError) && <p className="scan-error" role="alert"><CircleAlert size={15} />{paymentError || amountLimitError}</p>}
                <button className="button-primary scan-pay-button" disabled={!validAmount} onClick={handleAmountContinue}>Continue <ArrowRight size={16} /></button>
              </>
            )}
          </section>
        ) : <div className="panel scan-panel">
          <div className="scan-panel-heading"><span className="scan-heading-icon"><ScanLine size={19} /></span><div><h2>Scan a payment QR</h2><p>Point your camera at a merchant UPI QR code.</p></div></div>
          <div className={`scanner-frame${cameraRunning ? ' scanner-live' : ''}`}>
            <div id={scannerElementId} className="scanner-engine" aria-hidden={!cameraRunning} />
            {!cameraRunning && <div className="scanner-placeholder"><ScanLine size={35} /><span>{cameraStarting ? 'Opening camera...' : imageScanning ? 'Scanning selected image...' : 'QR scanner is ready'}</span><small>{cameraStarting ? 'Allow camera access when your browser asks.' : imageScanning ? 'Reading the QR code from your image.' : 'Point your camera at a merchant UPI QR code.'}</small></div>}
          </div>
          {cameraError && <p className="scan-error" role="alert"><CircleAlert size={15} />{cameraError}</p>}
          {scannedPayment?.error && <p className="scan-error" role="alert"><CircleAlert size={15} />{scannedPayment.error}</p>}
          <div className="scan-actions">
            {cameraRunning
              ? <button className="button-secondary" type="button" onClick={() => void stopCamera()} disabled={imageScanning}>Stop camera</button>
              : <button className="button-primary" type="button" onClick={() => void startCamera()} disabled={cameraStarting || imageScanning}><Camera size={16} /> {cameraStarting ? 'Opening camera...' : 'Start camera'}</button>}
            <button className="button-secondary" type="button" onClick={() => imageInputRef.current?.click()} disabled={cameraStarting || imageScanning}><ImagePlus size={16} /> {imageScanning ? 'Scanning image...' : 'Scan from image'}</button>
            <input ref={imageInputRef} className="scan-image-input" type="file" accept="image/*" onChange={handleImageSelection} aria-label="Select QR code image" hidden />
          </div>
          <p className="scan-demo-note"><ShieldCheck size={15} />Only UPI payment QR codes are supported. Payments in this prototype are simulated.</p>
        </div>}

        <aside className="panel available-credit-panel">
          <p className="eyebrow">AVAILABLE TO SPEND</p>
          <strong>{formatCurrency(availableCredit)}</strong>
          <span>of {formatCurrency(account.creditLimit)} total credit</span>
          <div className="available-credit-track"><span style={{ width: `${(availableCredit / account.creditLimit) * 100}%` }} /></div>
          <div className="credit-usage-note"><span>Current outstanding</span><b>{formatCurrency(balance)}</b></div>
        </aside>
      </section>

      {paymentSuccess && (
        <section className="scan-success-screen" aria-live="polite">
          <div className="scan-success-content">
            <span className="scan-success-icon"><Check size={28} strokeWidth={3} /></span>
            <p className="scan-success-kicker">PAYMENT COMPLETE</p>
            <h2>Payment successful</h2>
            <p className="scan-success-amount">{formatCurrencyPrecise(paymentSuccess.totalDebit)}</p>
            <p className="scan-success-amount-caption">Total debited · {formatCurrencyPrecise(paymentSuccess.amount)} to merchant + {formatCurrencyPrecise(paymentSuccess.fee)} Tr.c</p>
            <p className="scan-success-merchant">Paid to <strong>{paymentSuccess.merchant}</strong></p>
            <section className="scan-receipt-details" aria-label="Transaction details">
              <h3>Transaction details</h3>
              <dl>
                {[
                  ['Transaction ID', paymentSuccess.transactionId],
                  ['Date & time', paymentSuccess.date],
                  ['Merchant amount', formatCurrencyPrecise(paymentSuccess.amount)],
                  ['Transaction charge (Tr.c · 0.04%)', formatCurrencyPrecise(paymentSuccess.fee)],
                  ['Total card debit', formatCurrencyPrecise(paymentSuccess.totalDebit)],
                  ['Fee recipient', paymentSuccess.feeRecipient],
                  ['To UPI ID', paymentSuccess.toUpiId],
                  ['From UPI ID', paymentSuccess.fromUpiId],
                  ['Debited card', `${paymentSuccess.cardName} · ${paymentSuccess.cardNumber}`],
                  ['Payment instrument', paymentSuccess.paymentInstrument],
                  ['Payment mode', paymentSuccess.paymentMode],
                  ['Remarks', paymentSuccess.remarks],
                  ['Available credit', formatCurrency(availableCredit)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{label === 'Transaction ID' ? (
                      <span className="scan-transaction-id">
                        <span>{value}</span>
                        <button className="scan-copy-button" type="button" onClick={() => void handleCopyTransactionId()} aria-label="Copy transaction ID" title="Copy transaction ID"><Copy size={14} /></button>
                      </span>
                    ) : value}</dd>
                  </div>
                ))}
              </dl>
              {transactionIdCopyMessage && <p className="scan-copy-message" role="status">{transactionIdCopyMessage}</p>}
            </section>
            <section className="scan-payment-process" aria-label="Payment process">
              <h3>Payment process</h3>
              <ol>
                <li><span className="scan-process-check"><Check size={12} /></span><div><strong>Payment initiated</strong><small>{formatCurrencyPrecise(paymentSuccess.amount)} payment request created</small></div></li>
                <li><span className="scan-process-check"><Check size={12} /></span><div><strong>Card verified</strong><small>Demo card PIN verified securely</small></div></li>
                <li><span className="scan-process-check"><Check size={12} /></span><div><strong>Payment processed</strong><small>{formatCurrencyPrecise(paymentSuccess.totalDebit)} debited · {formatCurrencyPrecise(paymentSuccess.fee)} Tr.c allocated to bank account</small></div></li>
                <li><span className="scan-process-check"><Check size={12} /></span><div><strong>Payment successful</strong><small>Payment completed · {paymentSuccess.date}</small></div></li>
              </ol>
            </section>
            {shareMessage && <p className="scan-share-message" role="status">{shareMessage}</p>}
            <div className="scan-success-actions">
              <button className="button-primary" type="button" onClick={() => void handleShareReceipt()}><Share2 size={16} /> Share receipt</button>
              <Link className="button-secondary" to="/activity">View history <ArrowRight size={15} /></Link>
            </div>
            <button className="scan-another-link" type="button" onClick={resetScanner}><ScanLine size={15} /> Make another payment</button>
            <p className="scan-demo-note"><ShieldCheck size={15} />Demo payment only. No real funds were moved.</p>
          </div>
        </section>
      )}
    </>
  );
}

export default ScanPage;