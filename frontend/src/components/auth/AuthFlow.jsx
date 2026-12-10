import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { defaultCustomer, demoCustomers, getDemoCustomerByMobile } from '../../data/creditCardData.js';
<<<<<<< HEAD
import { demoAdminAccount, demoOtp, mobileNumberLength } from '../../data/authDemoData.js';
=======
import { demoOtp, mobileNumberLength } from '../../data/authDemoData.js';
import { getStoredSignupCustomer, storeSignupCustomer } from '../../utils/customerWelcomeStorage.js';
>>>>>>> Sujit_08/12/26_creditCard
import useAuth from '../../contexts/useAuth.js';
import Brand from '../layout/Brand.jsx';

function AuthFlow({ mode }) {
  const [step, setStep] = useState('mobile');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const isSignup = mode === 'signup';
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const previewCustomer = getDemoCustomerByMobile(mobile) ?? defaultCustomer;

  useEffect(() => {
    if (step !== 'otp' || secondsLeft === 0) return undefined;
    const timerId = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timerId);
  }, [secondsLeft, step]);

  const handleMobileSubmit = (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (isSignup && fullName.trim().length < 2) {
      setError('Enter your full name to continue.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setStep('otp');
    setOtp('');
    setSecondsLeft(30);
  };

  const handleOtpSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (otp !== demoOtp) {
      setError('That code doesn’t match. Use the demo OTP shown below.');
      return;
    }

    const isAdminLogin = !isSignup && mobile === demoAdminAccount.mobile;
    const customer = isSignup
      ? {
        ...defaultCustomer,
        id: `signup-${mobile}`,
        name: fullName.trim(),
        mobile,
        isNewCustomer: true,
        account: {
          ...defaultCustomer.account,
          name: fullName.trim(),
          cardName: 'Horizon Starter',
          cardNumber: `••••  ••••  ••••  ${mobile.slice(-4)}`,
          creditLimit: 150000,
          outstanding: 0,
          dueDate: 'Not generated yet',
          statementDate: 'Not generated yet',
          minimumDue: 0,
          hasStatement: false,
          cardStatus: 'Application received',
        },
      }
<<<<<<< HEAD
      : isAdminLogin
        ? { ...defaultCustomer, ...demoAdminAccount, role: 'admin', account: { ...defaultCustomer.account, name: demoAdminAccount.name } }
        : getDemoCustomerByMobile(mobile) ?? defaultCustomer;
    signIn({ ...customer, role: isAdminLogin ? 'admin' : customer.role, mobile: `+91 ${mobile}` });
    const destination = isAdminLogin
      ? '/admin'
      : location.state?.from?.pathname ?? '/';
=======
      : getStoredSignupCustomer(mobile) ?? getDemoCustomerByMobile(mobile) ?? defaultCustomer;
    if (isSignup) storeSignupCustomer(mobile, customer);
    signIn({ ...customer, mobile: `+91 ${mobile}` });
    const destination = location.state?.from?.pathname ?? '/';
>>>>>>> Sujit_08/12/26_creditCard
    navigate(destination, { replace: true });
  };

  const handleResend = () => {
    setOtp('');
    setError('');
    setNotice('A new demo code is ready. Use the OTP shown below.');
    setSecondsLeft(30);
  };

  return (
    <main className="auth-shell">
      <section className="auth-visual" aria-label="Horizon card benefits">
        <Brand />
        <div className="auth-visual-copy">
          <p className="auth-kicker"><span /> YOUR MONEY, IN GOOD HANDS</p>
          <h1>Credit that moves with <span>you.</span></h1>
          <p className="auth-visual-description">A clearer view of your card, your spending, and what’s coming next.</p>
          <div className="auth-preview-card">
            <div className="auth-preview-top"><span className="auth-preview-chip" /><span>HORIZON</span></div>
            <small>AVAILABLE CREDIT</small>
            <strong>₹{(previewCustomer.account.creditLimit - previewCustomer.account.outstanding).toLocaleString('en-IN')}</strong>
            <div className="auth-preview-footer"><span>{previewCustomer.account.cardName.toUpperCase()}</span><span>{previewCustomer.account.cardNumber.slice(-4)}</span></div>
          </div>
          <div className="auth-benefit"><ShieldCheck size={17} /><span>Simple, secure access to your card account</span></div>
        </div>
        <div className="auth-visual-footer">Horizon Credit Services <span>·</span> Secure account access</div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-mobile-brand"><Brand /></div>
          <p className="auth-step-label">{step === 'mobile' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'} <span /></p>
          <h2>{step === 'mobile' ? (isSignup ? 'Create your account' : 'Welcome back') : 'Verify your number'}</h2>
          <p className="auth-subtitle">
            {step === 'mobile'
              ? (isSignup ? 'Start with your details. It only takes a moment.' : 'Enter your mobile number to securely access your card.')
              : <>We’ve sent a one-time code to <strong>+91 {mobile}</strong>.</>}
          </p>

          {step === 'mobile' ? (
            <form className="auth-form" onSubmit={handleMobileSubmit}>
              {isSignup && (
                <label className="auth-field" htmlFor="signup-name">Full name
                  <input id="signup-name" type="text" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="As it appears on your PAN" />
                </label>
              )}
              <label className="auth-field" htmlFor="mobile-number">Mobile number
                <span className="mobile-input-wrap"><span className="country-code">🇮🇳 +91</span><input id="mobile-number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={mobileNumberLength} value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, '').slice(0, mobileNumberLength))} placeholder="10-digit mobile number" /></span>
              </label>
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="button-primary auth-submit" type="submit">{isSignup ? 'Continue to verification' : 'Continue with mobile'} <ArrowRight size={16} /></button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleOtpSubmit}>
              <div className="otp-number-row">
                <span>+91 {mobile}</span>
                <button type="button" onClick={() => { setStep('mobile'); setError(''); setNotice(''); }}>Change number</button>
              </div>
              <label className="auth-field" htmlFor="otp-code">6-digit verification code
                <input className="otp-input" id="otp-code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="• • • • • •" />
              </label>
              {error && <p className="auth-error" role="alert">{error}</p>}
              {notice && <p className="auth-notice" role="status">{notice}</p>}
              <div className="resend-row">
                <span>{secondsLeft > 0 ? <><Clock3 size={13} /> Resend code in 00:{String(secondsLeft).padStart(2, '0')}</> : 'Didn’t receive a code?'}</span>
                <button type="button" disabled={secondsLeft > 0} onClick={handleResend}>Resend code</button>
              </div>
              <button className="button-primary auth-submit" type="submit">Verify &amp; continue <ArrowRight size={16} /></button>
              <button className="auth-back-button" type="button" onClick={() => { setStep('mobile'); setError(''); }}><ArrowLeft size={14} /> Back</button>
            </form>
          )}

<<<<<<< HEAD
          {!isSignup && step === 'mobile' && (
            <section className="demo-customer-picker" aria-label="Available demo customer accounts">
              <p>Try a demo account</p>
              <div className="demo-customer-options">
                {demoCustomers.map((customer) => (
                  <button
                    aria-pressed={mobile === customer.mobile}
                    className={mobile === customer.mobile ? 'demo-customer-selected' : ''}
                    key={customer.id}
                    onClick={() => setMobile(customer.mobile)}
                    type="button"
                  >
                    <strong>{customer.name}</strong>
                    <span>+91 {customer.mobile}</span>
                  </button>
                ))}
                <button
                  aria-pressed={mobile === demoAdminAccount.mobile}
                  className={mobile === demoAdminAccount.mobile ? 'demo-customer-selected' : ''}
                  onClick={() => setMobile(demoAdminAccount.mobile)}
                  type="button"
                >
                  <strong>BT Credit Card Admin</strong>
                  <span>+91 {demoAdminAccount.mobile} · Admin demo</span>
                </button>
              </div>
            </section>
          )}
          <div className="demo-otp-note"><LockKeyhole size={15} /><span><strong>Prototype mode</strong>{step === 'otp' ? <>Demo OTP: <b>{demoOtp}</b></> : 'Choose a demo account above, or use any valid 10-digit number.'}</span></div>
          <div className="auth-switch">
            {isSignup ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New to Horizon? <Link to="/signup">Create an account</Link></>}
          </div>
=======
>>>>>>> Sujit_08/12/26_creditCard
          <p className="auth-terms">By continuing, you agree to our <span>Terms</span> and <span>Privacy Policy</span>.</p>
          <div className="auth-success-hint"><Check size={13} /> Your account information stays private and secure.</div>
        </div>
      </section>
    </main>
  );
}

export default AuthFlow;
