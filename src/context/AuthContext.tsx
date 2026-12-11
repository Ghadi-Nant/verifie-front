import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  api,
  refreshSession,
  setAccessToken,
  setOnUnauthorized,
} from '../lib/api';

interface User {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  /*
   * Appelé lorsque le refresh token est invalide,
   * expiré ou révoqué.
   */
  useEffect(() => {
    setOnUnauthorized(clearSession);

    return () => {
      setOnUnauthorized(null);
    };
  }, [clearSession]);

  /*
   * Restauration silencieuse de la session.
   */
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const data = await refreshSession();

        if (cancelled) return;

        setAccessToken(data.accessToken);
        setUser(data.user);
      } catch {
        if (!cancelled) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', {
      email,
      password,
    });

    setAccessToken(data.accessToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post(
        '/auth/logout',
        undefined,
        {
          _skipAuthRefresh: true,
        } as any,
      );
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }

  return ctx;
}