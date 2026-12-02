import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/apiClient';
import {
  getCurrentUser,
  loginUser,
  registerStudent,
} from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));
  const [sessionNotice, setSessionNotice] = useState('');

  const clearSession = useCallback((notice = '') => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setSessionNotice(notice);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession('Your session expired or is no longer valid. Please sign in again.');
      navigate('/login', { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession, navigate]);

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);

    getCurrentUser(controller.signal, { skipAuthRedirect: true })
      .then((me) => {
        if (controller.signal.aborted) return;
        setToken(existingToken);
        setUser(me);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err?.response?.status === 401 || err?.response?.status === 404) {
          clearSession();
        } else {
          // If Auth Service is temporarily unreachable during restore, fail closed safely
          clearSession();
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [clearSession]);

  const login = useCallback(async ({ email, password }) => {
    const authPayload = await loginUser({ email, password });
    const issuedToken = authPayload?.token;
    if (!issuedToken) {
      throw new Error('Authentication succeeded without a valid Bearer token.');
    }

    setStoredToken(issuedToken);
    try {
      const verifiedUser = await getCurrentUser(undefined, {
        skipAuthRedirect: true,
      });
      setToken(issuedToken);
      setUser(verifiedUser);
      setSessionNotice('');
      return verifiedUser;
    } catch (error) {
      clearStoredToken();
      setToken(null);
      setUser(null);
      throw error;
    }
  }, []);

  const register = useCallback(async ({ fullName, email, password }) => {
    return registerStudent({ fullName, email, password });
  }, []);

  const logout = useCallback(() => {
    clearSession('');
    navigate('/login', { replace: true });
  }, [clearSession, navigate]);

  const value = useMemo(() => {
    const role = user?.role || null;
    return {
      user,
      token,
      role,
      isAuthenticated: Boolean(user && token),
      isStudent: role === 'STUDENT',
      isAdmin: role === 'ADMIN',
      isLoading,
      sessionNotice,
      clearSessionNotice: () => setSessionNotice(''),
      login,
      register,
      logout,
    };
  }, [user, token, isLoading, sessionNotice, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
