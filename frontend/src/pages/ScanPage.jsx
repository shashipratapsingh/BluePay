import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Check, CircleAlert, ImagePlus, ScanLine, ShieldCheck } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { demoCardPin, demoPaymentOtp } from '../data/demoPaymentData.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const scannerElementId = 'credit-card-qr-reader';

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

  if (!upiId || !payee) return { error: 'This QR code is missing payment details.' };
  if (currency && currency !== 'INR') return { error: 'Only INR payments are supported.' };

  return { upiId, payee };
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
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [paymentOtp, setPaymentOtp] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const scannerRef = useRef(null);
  const scannerSessionRef = useRef(0);
  const scannerStartingRef = useRef(false);
  const qrHandledRef = useRef(false);
  const mountedRef = useRef(false);
  const imageInputRef = useRef(null);
  const { account, balance, onPurchase } = useOutletContext();
  const availableCredit = Math.max(account.creditLimit - balance, 0);
  const scannedPayment = rawQr ? parseUpiQr(rawQr) : null;
  const amount = Number(manualAmount);
  const validAmount = Number.isFinite(amount) && amount > 0 && amount <= availableCredit;
  const amountLimitError = Number.isFinite(amount) && amount > availableCredit
    ? `This amount is above your available credit of ${formatCurrency(availableCredit)}.`
    : '';

  const acceptScannedQr = useCallback((decodedText) => {
    setRawQr(decodedText);
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setRequiresOtp(false);
    setPaymentOtp('');
    setPaymentSuccess(null);
    setPaymentError('');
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
    setRequiresOtp(false);
    setPaymentOtp('');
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
    setRequiresOtp(false);
    setPaymentOtp('');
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

    setRequiresPin(false);
    setRequiresOtp(true);
    setCardPin('');
    setPaymentError('');
  };

  const handleOtpSubmit = (event) => {
    event.preventDefault();
    setPaymentError('');

    if (!/^\d{6}$/.test(paymentOtp)) {
      setPaymentError('Enter the 6-digit demo payment OTP.');
      return;
    }
    if (paymentOtp !== demoPaymentOtp) {
      setPaymentOtp('');
      setPaymentError('Incorrect demo OTP. Check the sample OTP below and try again.');
      return;
    }

    if (!onPurchase(scannedPayment.payee, amount)) {
      setPaymentError('Payment declined. Check your available credit and try again.');
      return;
    }

    setPaymentSuccess({ merchant: scannedPayment.payee, amount });
    setRequiresPin(false);
    setCardPin('');
    setRequiresOtp(false);
    setPaymentOtp('');
    setPaymentError('');
  };

  const resetScanner = () => {
    setRawQr('');
    setManualAmount('');
    setRequiresPin(false);
    setCardPin('');
    setRequiresOtp(false);
    setPaymentOtp('');
    setPaymentError('');
    setPaymentSuccess(null);
    void startCamera();
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">PAY WITH YOUR HORIZON CARD</p>
          <h1>Scan &amp; pay<span>.</span></h1>
          <p className="welcome-subtitle">Scan a merchant QR, enter the amount, then verify your demo card PIN and OTP.</p>
        </div>
      </section>

      <section className="scan-layout">
        <div className="panel scan-panel">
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
          <div className="panel-heading"><div><p className="eyebrow">QR CODE DETECTED</p><h2 id="scanned-payment-heading">{requiresOtp ? 'Verify payment OTP' : requiresPin ? 'Verify card PIN' : 'Enter payment amount'}</h2></div><span className="scan-verified"><Check size={14} /> UPI</span></div>
          <div className="scanned-merchant"><span className="merchant-avatar">{scannedPayment.payee.slice(0, 1).toUpperCase()}</span><div><strong>{scannedPayment.payee}</strong><small>{scannedPayment.upiId}</small></div></div>
          {requiresOtp ? (
            <>
              <div className="scanned-amount"><span>Payment amount</span><strong>{formatCurrency(amount)}</strong></div>
              <form className="scan-pin-form" onSubmit={handleOtpSubmit}>
                <label className="field-label" htmlFor="payment-otp">6-digit demo OTP
                  <input id="payment-otp" className="payment-input scan-pin-input" type="password" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={paymentOtp} onChange={(event) => { setPaymentOtp(event.target.value.replace(/\D/g, '').slice(0, 6)); setPaymentError(''); }} placeholder="Enter 6-digit OTP" />
                </label>
                <p className="scan-pin-demo">Demo OTP: <strong>{demoPaymentOtp}</strong>. No SMS is sent by this prototype.</p>
                <div className="scan-pin-actions">
                  <button className="button-secondary" type="button" onClick={() => { setRequiresOtp(false); setRequiresPin(true); setPaymentOtp(''); setPaymentError(''); }}>Back to PIN</button>
                  <button className="button-primary" type="submit">Verify OTP &amp; pay <ArrowRight size={15} /></button>
                </div>
              </form>
            </>
          ) : requiresPin ? (
            <>
              <div className="scanned-amount"><span>Payment amount</span><strong>{formatCurrency(amount)}</strong></div>
              <form className="scan-pin-form" onSubmit={handlePinSubmit}>
                <label className="field-label" htmlFor="card-pin">6-digit demo card PIN
                  <input id="card-pin" className="payment-input scan-pin-input" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={cardPin} onChange={(event) => { setCardPin(event.target.value.replace(/\D/g, '').slice(0, 6)); setPaymentError(''); }} placeholder="Enter 6-digit PIN" />
                </label>
                <p className="scan-pin-demo">Demo PIN: <strong>{demoCardPin}</strong>. Never enter your real card PIN in this prototype.</p>
                <div className="scan-pin-actions">
                  <button className="button-secondary" type="button" onClick={() => { setRequiresPin(false); setCardPin(''); setPaymentError(''); }}>Back to amount</button>
                  <button className="button-primary" type="submit">Continue to OTP <ArrowRight size={15} /></button>
                </div>
              </form>
            </>
          ) : (
            <>
              <label className="field-label scan-amount-label" htmlFor="scan-amount">Payment amount (₹)
                <input id="scan-amount" className="payment-input" type="number" min="1" max={availableCredit} value={manualAmount} onChange={(event) => { setManualAmount(event.target.value); setPaymentError(''); }} placeholder="Enter the amount" />
              </label>
              <p className="scan-impact-note">Enter the amount you want to pay. It must not exceed your available credit of {formatCurrency(availableCredit)}.</p>
            </>
          )}
          {(paymentError || amountLimitError) && <p className="scan-error" role="alert"><CircleAlert size={15} />{paymentError || amountLimitError}</p>}
          {!requiresPin && !requiresOtp && <button className="button-primary scan-pay-button" disabled={!validAmount} onClick={handleAmountContinue}>Pay {formatCurrency(validAmount ? amount : 0)} with card <ArrowRight size={16} /></button>}
        </section>
      )}
    </>
  );
}

export default ScanPage;
