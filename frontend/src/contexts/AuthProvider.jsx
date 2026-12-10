import { useCallback, useMemo, useState } from 'react';
import AuthContext from './AuthContext.js';
import { markCustomerWelcomeShown, shouldShowCustomerWelcome } from '../utils/customerWelcomeStorage.js';

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [showCreditPopup, setShowCreditPopup] = useState(false);

  const signIn = useCallback((profile) => {
    setUser(profile);
    const shouldShowWelcome = shouldShowCustomerWelcome(profile);
    if (shouldShowWelcome) markCustomerWelcomeShown(profile);
    setShowCreditPopup(shouldShowWelcome);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setShowCreditPopup(false);
  }, []);

  const consumeCreditPopup = useCallback(() => {
    setShowCreditPopup(false);
  }, []);

  const value = useMemo(() => ({
    user,
    showCreditPopup,
    signIn,
    signOut,
    consumeCreditPopup,
  }), [user, showCreditPopup, signIn, signOut, consumeCreditPopup]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
