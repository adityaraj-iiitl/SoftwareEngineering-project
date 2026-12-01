import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

const TOKEN_KEY = 'karunam_user_token';
const USER_KEY = 'karunam_user';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}

export function AuthProvider({ children }) {
  const { addToast } = useToast();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  // Verify stored token on mount or token change so refreshes preserve valid sessions.
  useEffect(() => {
    let mounted = true;
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiService
      .authMe(token)
      .then((res) => {
        if (!mounted) return;
        if (res && res.success && res.user) {
          setUser(res.user);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        } else {
          clearSession();
        }
      })
      .catch(() => {
        if (mounted) clearSession();
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [token, clearSession]);

  const login = async (email, password) => {
    const res = await apiService.authLogin({ email, password });
    if (!res.success || !res.token) throw new Error(res.message || 'Login failed.');
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user || null));
    setToken(res.token);
    setUser(res.user || null);
    addToast(res.message || 'Welcome back to Karunam.', 'success');
    return res;
  };

  const register = async (data) => {
    const res = await apiService.authRegister(data);
    if (!res.success || !res.token) throw new Error(res.message || 'Registration failed.');
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user || null));
    setToken(res.token);
    setUser(res.user || null);
    addToast(res.message || 'Your Karunam account has been created.', 'success');
    return res;
  };

  const logout = async () => {
    const activeToken = token;
    clearSession();
    if (activeToken) {
      try {
        await apiService.authLogout(activeToken);
      } catch {
        // Local session already cleared; ignore network errors during logout.
      }
      addToast('Signed out successfully.', 'info');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
