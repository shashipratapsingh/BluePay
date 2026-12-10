const welcomeStoragePrefix = 'bluepay:customer-welcome:';
const signupStoragePrefix = 'bluepay:customer-profile:';
const welcomeIntervalMs = 20 * 24 * 60 * 60 * 1000;

export function shouldShowCustomerWelcome(profile, now = Date.now()) {
  if (profile.role === 'admin') return false;
  if (profile.isNewCustomer) return true;

  try {
    const lastShown = Number(window.localStorage.getItem(`${welcomeStoragePrefix}${profile.id}`));
    return !Number.isFinite(lastShown) || lastShown <= 0 || now - lastShown >= welcomeIntervalMs;
  } catch {
    return true;
  }
}

export function markCustomerWelcomeShown(profile, now = Date.now()) {
  try {
    window.localStorage.setItem(`${welcomeStoragePrefix}${profile.id}`, String(now));
  } catch {
    // The welcome popup can still work for this session when storage is unavailable.
  }
}

export function getStoredSignupCustomer(mobile) {
  try {
    const value = window.localStorage.getItem(`${signupStoragePrefix}${mobile}`);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function storeSignupCustomer(mobile, profile) {
  try {
    const returningProfile = { ...profile, isNewCustomer: false };
    window.localStorage.setItem(`${signupStoragePrefix}${mobile}`, JSON.stringify(returningProfile));
  } catch {
    // A backend profile store is needed for persistence when browser storage is unavailable.
  }
}
