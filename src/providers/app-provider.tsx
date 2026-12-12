"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  DEFAULT_LANGUAGE,
  DEFAULT_ROLE,
  LANGUAGE_STORAGE_KEY,
  ROLE_STORAGE_KEY,
  USER_STORAGE_KEY,
} from "@/data/constants";
import { DEMO_BUYER, DEMO_FARMER } from "@/data/seed";
import { translate, type TranslationKey } from "@/lib/i18n";
import type { Language, Role, UserProfile } from "@/types";

interface AppContextValue {
  language: Language;
  role: Role;
  user: UserProfile | null;
  hydrated: boolean;
  setLanguage: (language: Language) => void;
  setRole: (role: Role) => void;
  /** Demo login: picks the seeded farmer or buyer profile. */
  signInAs: (role: Role) => void;
  signOut: () => void;
  register: (profile: UserProfile) => void;
  updateProfile: (profile: UserProfile) => void;
  t: (key: TranslationKey) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStoredLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return value === "en" || value === "bn" ? value : DEFAULT_LANGUAGE;
}

function readStoredRole(): Role {
  if (typeof window === "undefined") return DEFAULT_ROLE;
  const value = window.localStorage.getItem(ROLE_STORAGE_KEY);
  return value === "farmer" || value === "buyer" ? value : DEFAULT_ROLE;
}

function readStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  // Deterministic defaults keep SSR and the browser's first render identical.
  // Persisted demo preferences are hydrated only after mount.
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [role, setRoleState] = useState<Role>(DEFAULT_ROLE);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const storedLanguage = readStoredLanguage();
    const storedRole = readStoredRole();
    const storedUser = readStoredUser();
    const id = window.setTimeout(() => {
      setLanguageState(storedLanguage);
      setRoleState(storedRole);
      setUser(storedUser);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      document.documentElement.lang = next;
    }
  }, []);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ROLE_STORAGE_KEY, next);
    }
  }, []);

  const persistUser = useCallback((profile: UserProfile | null) => {
    setUser(profile);
    if (typeof window === "undefined") return;
    if (profile) {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    } else {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const signInAs = useCallback(
    (next: Role) => {
      const profile = next === "farmer" ? DEMO_FARMER : DEMO_BUYER;
      persistUser(profile);
      setRole(next);
    },
    [persistUser, setRole],
  );

  const signOut = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const register = useCallback(
    (profile: UserProfile) => {
      persistUser(profile);
      setRole(profile.role);
    },
    [persistUser, setRole],
  );

  const updateProfile = useCallback(
    (profile: UserProfile) => {
      persistUser(profile);
    },
    [persistUser],
  );

  const t = useCallback(
    (key: TranslationKey) => translate(key, language),
    [language],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      role,
      user,
      hydrated,
      setLanguage,
      setRole,
      signInAs,
      signOut,
      register,
      updateProfile,
      t,
    }),
    [
      language,
      role,
      user,
      hydrated,
      setLanguage,
      setRole,
      signInAs,
      signOut,
      register,
      updateProfile,
      t,
    ],
  );

  // Keep the html lang attribute in sync for accessibility / SEO.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside <AppProvider>");
  }
  return context;
}
