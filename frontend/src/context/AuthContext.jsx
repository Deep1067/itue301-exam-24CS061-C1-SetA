import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'swiftparcel_auth';

function getInitialAuth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        customer: parsed.customer || null,
        token: parsed.token || null,
        role: parsed.role || null,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  const login = (customerData, jwtToken) => {
    const nextAuth = {
      customer: customerData,
      token: jwtToken,
      role: customerData?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
