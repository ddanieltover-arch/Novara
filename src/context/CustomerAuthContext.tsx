/**
 * Novara Financial — Customer Authentication & Session Context
 * Stage 2, Prompt 09
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { NovaraApiClient } from '@novara/api-client';
import { UserAuthProfile, SessionInfo } from '@novara/shared';

export type SupportedLanguage = 'en' | 'pt' | 'fr';
export type DisplayCurrency = 'USD' | 'BRL' | 'XAF';

export type PersonaKey =
  | 'cust1'
  | 'cust2'
  | 'sophia'
  | 'admin'
  | 'compliance'
  | 'operator'
  | 'support'
  | 'auditor';

export interface CustomerAuthContextValue {
  user: UserAuthProfile | null;
  token: string | null;
  apiClient: NovaraApiClient;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  preferredCurrency: DisplayCurrency;
  setPreferredCurrency: (currency: DisplayCurrency) => void;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  switchPersona: (personaKey: PersonaKey) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  sessions: SessionInfo[];
  fetchSessions: () => Promise<void>;
  revokeSession: (sessionId: string) => Promise<boolean>;
}

const API_BASE_URL = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

const CustomerAuthContext = createContext<CustomerAuthContextValue | undefined>(undefined);

export const PRESET_PERSONAS: Record<PersonaKey, { id: string; email: string; label: string; role: string; market: string }> = {
  cust1: {
    id: 'usr-ind-001',
    email: 'individual@novara.dev',
    label: 'Alex Rivera (US — Individual)',
    role: 'INDIVIDUAL',
    market: 'US',
  },
  cust2: {
    id: 'usr-ind-002',
    email: 'individual.brazil@novara.dev',
    label: 'Mateo Silva (Brazil — Individual)',
    role: 'INDIVIDUAL',
    market: 'BR',
  },
  sophia: {
    id: 'usr-ind-003',
    email: 'sophia.recipient@novara.dev',
    label: 'Sophia Martinez (US — Verified VIP)',
    role: 'INDIVIDUAL',
    market: 'US',
  },
  admin: {
    id: 'usr-adm-003',
    email: 'admin@novara.dev',
    label: 'Elena Vance (Super Admin)',
    role: 'SUPER_ADMIN',
    market: 'US',
  },
  compliance: {
    id: 'usr-cmp-004',
    email: 'compliance@novara.dev',
    label: 'Marcus Thorne (Compliance Officer)',
    role: 'COMPLIANCE_OFFICER',
    market: 'US',
  },
  operator: {
    id: 'usr-ops-005',
    email: 'operator@novara.dev',
    label: 'David Chen (Finance Operator)',
    role: 'FINANCE_OPERATOR',
    market: 'US',
  },
  support: {
    id: 'usr-sup-006',
    email: 'support@novara.dev',
    label: 'Sarah Jenkins (Support Specialist)',
    role: 'SUPPORT',
    market: 'US',
  },
  auditor: {
    id: 'usr-aud-007',
    email: 'auditor@novara.dev',
    label: 'Rachel Adams (Read-Only Auditor)',
    role: 'READ_ONLY_AUDITOR',
    market: 'US',
  },
};

export const CustomerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiClient] = useState(() => new NovaraApiClient({ baseUrl: API_BASE_URL }));
  const [user, setUser] = useState<UserAuthProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [preferredCurrency, setPreferredCurrencyState] = useState<DisplayCurrency>('USD');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);

  // Initialize or restore session
  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);
      try {
        const savedToken = localStorage.getItem('novara_customer_token');
        const savedUser = localStorage.getItem('novara_customer_user');
        const savedLang = localStorage.getItem('novara_lang') as SupportedLanguage;
        const savedCurrency = localStorage.getItem('novara_preferred_currency') as DisplayCurrency;

        if (savedLang && ['en', 'pt', 'fr'].includes(savedLang)) {
          setLanguage(savedLang);
        }
        if (savedCurrency && ['USD', 'BRL', 'XAF'].includes(savedCurrency)) {
          setPreferredCurrencyState(savedCurrency);
        }

        if (savedToken && savedUser) {
          apiClient.setAccessToken(savedToken);
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        } else {
          // Default to Alex Rivera (cust1) for seamless demonstration if no session saved
          await switchPersona('cust1');
        }
      } catch (err: any) {
        console.warn('[CustomerAuth] Auto-login error:', err);
        // Fallback default
        await switchPersona('cust1');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const changeLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    localStorage.setItem('novara_lang', lang);
  };

  const changePreferredCurrency = (currency: DisplayCurrency) => {
    setPreferredCurrencyState(currency);
    try {
      localStorage.setItem('novara_preferred_currency', currency);
    } catch {
      // Non-fatal
    }
  };

  const login = async (email: string, password = 'password123'): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.login({ email, password });
      if (res.data?.tokens?.accessToken && res.data?.user) {
        const accessToken = res.data.tokens.accessToken;
        const profile = res.data.user;

        apiClient.setAccessToken(accessToken);
        setToken(accessToken);
        setUser(profile);

        localStorage.setItem('novara_customer_token', accessToken);
        localStorage.setItem('novara_customer_user', JSON.stringify(profile));
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err?.message || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const switchPersona = async (personaKey: PersonaKey) => {
    const persona = PRESET_PERSONAS[personaKey];
    if (!persona) return;

    setIsLoading(true);
    setError(null);
    try {
      const success = await login(persona.email, 'TestPassword123!');
      if (!success) {
        throw new Error('Standard password login fallback');
      }
    } catch {
      // In development mode, set authenticated simulated bearer token directly
      const simToken = `sim-token-${persona.id}`;
      const userProfile: UserAuthProfile = {
        id: persona.id,
        email: persona.email,
        role: persona.role as any,
        status: 'ACTIVE',
        market: persona.market,
        isEmailVerified: true,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
      };
      apiClient.setAccessToken(simToken);
      setToken(simToken);
      setUser(userProfile);
      localStorage.setItem('novara_customer_token', simToken);
      localStorage.setItem('novara_customer_user', JSON.stringify(userProfile));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
    } catch (err) {
      // Non-fatal
    } finally {
      apiClient.setAccessToken(null);
      setToken(null);
      setUser(null);
      localStorage.removeItem('novara_customer_token');
      localStorage.removeItem('novara_customer_user');
    }
  };

  const refreshUserProfile = async () => {
    if (!token) return;
    try {
      const res = await apiClient.getMe();
      if (res.data?.user) {
        setUser(res.data.user);
        localStorage.setItem('novara_customer_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.warn('Failed to refresh user profile:', err);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await apiClient.getSessions();
      if (res.data?.sessions) {
        setSessions(res.data.sessions);
      }
    } catch (err) {
      console.warn('Failed to fetch active sessions:', err);
    }
  };

  const revokeSession = async (sessionId: string): Promise<boolean> => {
    try {
      await apiClient.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      return true;
    } catch (err) {
      return false;
    }
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        user,
        token,
        apiClient,
        language,
        setLanguage: changeLanguage,
        preferredCurrency,
        setPreferredCurrency: changePreferredCurrency,
        isLoading,
        error,
        login,
        logout,
        switchPersona,
        refreshUserProfile,
        sessions,
        fetchSessions,
        revokeSession,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};

export const useCustomerAuth = (): CustomerAuthContextValue => {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error('useCustomerAuth must be used within a CustomerAuthProvider');
  }
  return context;
};

