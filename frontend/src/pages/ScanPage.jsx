import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Check, CircleAlert, ScanLine, ShieldCheck } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { demoCardPin } from '../data/demoPaymentData.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const demoQrValue = 'upi://pay?pa=greenleafcafe@okaxis&pn=Green%20Leaf%20Cafe&am=350&cu=INR';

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

  if (!upiId || !payee) return { error: 'This QR code is missing payment details.' };
  if (currency && currency !== 'INR') return { error: 'Only INR payments are supported.' };

  return { upiId, payee };
}

function ScanPage() {
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [rawQr, setRawQr] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [requiresPin, setRequiresPin] = useState(false);
  const [cardPin, setCardPin] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const videoRef = useRef(null);
  const { account, balance, onPurchase } = useOutletContext();
  const availableCredit = Math.max(account.creditLimit - balance, 0);
  const scannedPayment = rawQr ? parseUpiQr(rawQr) : null;
  const amount = Number(manualAmount);
  const validAmount = Number.isFinite(amount) && amount > 0 && amount <= availableCredit;
  const amountLimitError = Number.isFinite(amount) && amount > availableCredit
    ? `This amount is above your available credit of ${formatCurrency(availableCredit)}.`
    : '';

  useEffect(() => {
    if (!cameraStream) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    let active = true;
    let frameId;
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    video.srcObject = cameraStream;

    const scanNextFrame = async () => {
      if (!active) return;
      try {
        if (video.readyState >= 2) {
          const codes = await detector.detect(video);
          if (codes.length > 0) {
            setRawQr(codes[0].rawValue);
            setManualAmount('');
            setRequiresPin(false);
            setCardPin('');
            setPaymentSuccess(null);
            setPaymentError('');
            setCameraStream(null);
            return;
          }
        }
        frameId = window.requestAnimationFrame(scanNextFrame);
      } catch {
        setCameraError('We couldn’t read that QR code. Try again or use the demo scan.');
        setCameraStream(null);
      }
    };

    video.play()
      .then(scanNextFrame)
      .catch(() => {
        setCameraError('Camera preview could not start. Check camera permission or use the demo scan.');
        setCameraStream(null);
      });

    return () => {
      active = false;
      if (frameId) window.cancelAnimationFrame(frameId);
      cameraStream.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const startCamera = async () => {
    setCameraError('');
    setPaymentError('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser. You can still try the demo scan.');
      return;
    }
    if (!window.BarcodeDetector) {
      setCameraError('Live QR scanning is not supported in this browser. You can still try the demo scan.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      setRawQr('');
      setManualAmount('');
      setRequiresPin(false);
      setCardPin('');
      setPaymentSuccess(null);
      setCameraStream(stream);
    } catch (error) {
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setCameraError('Camera permission was denied. Allow camera access or use the demo scan.');
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        setCameraError('No camera was found on this device. You can still try the demo scan.');
      } else {
        setCameraError('Camera could not be opened. You can still try the demo scan.');
      }
    }
  };

  const useDemoQr = () => {
    setCameraError('');
    setPaymentError('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentSuccess(null);
    setRawQr(demoQrValue);
  };

  const handleAmountContinue = () => {
    if (!scannedPayment || scannedPayment.error) {
      setPaymentError(scannedPayment?.error ?? 'Scan a UPI payment QR code to continue.');
      return;
    }
    if (!validAmount) {
      setPaymentError(amount > availableCredit
        ? `This amount is above your available credit of ${formatCurrency(availableCredit)}.`
        : 'Enter a valid payment amount.');
      return;
    }

    setPaymentError('');
    setRequiresPin(true);
  };

  const handlePinSubmit = (event) => {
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

    if (!onPurchase(scannedPayment.payee, amount)) {
      setPaymentError('Payment declined. Check your available credit and try again.');
      return;
    }

    setPaymentSuccess({ merchant: scannedPayment.payee, amount });
    setRequiresPin(false);
    setCardPin('');
    setPaymentError('');
  };

  const resetScanner = () => {
    setRawQr('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setPaymentError('');
    setPaymentSuccess(null);
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">PAY WITH YOUR HORIZON CARD</p>
          <h1>Scan &amp; pay<span>.</span></h1>
          <p className="welcome-subtitle">Scan a merchant QR, enter the amount, then verify the demo PIN to pay.</p>
        </div>
      </section>

      <section className="scan-layout">
        <div className="panel scan-panel">
          <div className="scan-panel-heading"><span className="scan-heading-icon"><ScanLine size={19} /></span><div><h2>Scan a payment QR</h2><p>Point your camera at a merchant UPI QR code.</p></div></div>
          <div className={`scanner-frame${cameraStream ? ' scanner-live' : ''}`}>
            {cameraStream ? (
              <video ref={videoRef} className="scanner-video" muted playsInline />
            ) : (
              <div className="scanner-placeholder"><ScanLine size={35} /><span>QR scanner is ready</span><small>Camera scanning requires permission and browser support.</small></div>
            )}
            <span className="scanner-corner scanner-corner-tl" /><span className="scanner-corner scanner-corner-tr" />
            <span className="scanner-corner scanner-corner-bl" /><span className="scanner-corner scanner-corner-br" />
            {cameraStream && <span className="scanner-line" />}
          </div>
          {cameraError && <p className="scan-error" role="alert"><CircleAlert size={15} />{cameraError}</p>}
          {scannedPayment?.error && <p className="scan-error" role="alert"><CircleAlert size={15} />{scannedPayment.error}</p>}
          <div className="scan-actions">
            {cameraStream
              ? <button className="button-secondary" onClick={() => setCameraStream(null)}>Stop camera</button>
              : <button className="button-primary" onClick={startCamera}><Camera size={16} /> Start camera</button>}
            <button className="button-secondary" onClick={useDemoQr}>Try demo scan</button>
          </div>
          <p className="scan-demo-note"><ShieldCheck size={15} />Demo only. Scanning does not charge anything until you confirm.</p>
        </div>

        <aside className="panel available-credit-panel">
          <p className="eyebrow">AVAILABLE TO SPEND</p>
          <strong>{formatCurrency(availableCredit)}</strong>
          <span>of {formatCurrency(account.creditLimit)} total credit</span>
          <div className="available-credit-track"><span style={{ width: `${(availableCredit / account.creditLimit) * 100}%` }} /></div>
          <div className="credit-usage-note"><span>Current outstanding</span><b>{formatCurrency(balance)}</b></div>
        </aside>
      </section>

      {paymentSuccess ? (
        <section className="panel scan-success-panel" aria-live="polite">
          <span className="scan-success-icon"><Check size={24} /></span>
          <p className="eyebrow">PAYMENT CONFIRMED</p>
          <h2>Payment successful</h2>
          <p className="scan-success-amount">{formatCurrency(paymentSuccess.amount)}</p>
          <p className="scan-success-merchant">Paid to {paymentSuccess.merchant} using your Horizon card.</p>
          <p className="scan-success-credit">Available credit remaining: <strong>{formatCurrency(availableCredit)}</strong></p>
          <div className="scan-success-actions">
            <Link className="button-secondary" to="/activity">View history <ArrowRight size={15} /></Link>
            <button className="button-primary" onClick={resetScanner}>Scan another QR <ScanLine size={15} /></button>
          </div>
          <p className="scan-demo-note"><ShieldCheck size={15} />This was a demo payment. No real funds were moved.</p>
        </section>
      ) : scannedPayment && !scannedPayment.error && (
        <section className="panel scanned-payment-panel" aria-labelledby="scanned-payment-heading">
          <div className="panel-heading"><div><p className="eyebrow">QR CODE DETECTED</p><h2 id="scanned-payment-heading">{requiresPin ? 'Verify payment' : 'Enter payment amount'}</h2></div><span className="scan-verified"><Check size={14} /> UPI</span></div>
          <div className="scanned-merchant"><span className="merchant-avatar">{scannedPayment.payee.slice(0, 1).toUpperCase()}</span><div><strong>{scannedPayment.payee}</strong><small>{scannedPayment.upiId}</small></div></div>
          {!requiresPin ? (
            <>
              <label className="field-label scan-amount-label" htmlFor="scan-amount">Payment amount (₹)
                <input id="scan-amount" className="payment-input" type="number" min="1" max={availableCredit} value={manualAmount} onChange={(event) => { setManualAmount(event.target.value); setPaymentError(''); }} placeholder="Enter the amount" />
              </label>
              <p className="scan-impact-note">Enter the amount you want to pay. It must not exceed your available credit of {formatCurrency(availableCredit)}.</p>
            </>
          ) : (
            <>
              <div className="scanned-amount"><span>Payment amount</span><strong>{formatCurrency(amount)}</strong></div>
              <form className="scan-pin-form" onSubmit={handlePinSubmit}>
                <label className="field-label" htmlFor="card-pin">6-digit demo card PIN
                  <input id="card-pin" className="payment-input scan-pin-input" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={cardPin} onChange={(event) => { setCardPin(event.target.value.replace(/\D/g, '').slice(0, 6)); setPaymentError(''); }} placeholder="Enter 6-digit PIN" />
                </label>
                <p className="scan-pin-demo">Demo PIN: <strong>{demoCardPin}</strong>. Never enter your real card PIN in this prototype.</p>
                <div className="scan-pin-actions">
                  <button className="button-secondary" type="button" onClick={() => { setRequiresPin(false); setCardPin(''); setPaymentError(''); }}>Back to amount</button>
                  <button className="button-primary" type="submit">Verify PIN &amp; pay <ArrowRight size={15} /></button>
                </div>
              </form>
            </>
          )}
          {(paymentError || amountLimitError) && <p className="scan-error" role="alert"><CircleAlert size={15} />{paymentError || amountLimitError}</p>}
          {!requiresPin && <button className="button-primary scan-pay-button" disabled={!validAmount} onClick={handleAmountContinue}>Pay {formatCurrency(validAmount ? amount : 0)} with card <ArrowRight size={16} /></button>}
        </section>
      )}
    </>
  );
}

export default ScanPage;
