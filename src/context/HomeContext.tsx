import { createContext, useContext, useState, useCallback } from 'react';

interface HomeContextValue {
  homeKey: number;
  goHome: () => void;
}

const HomeContext = createContext<HomeContextValue | null>(null);

export function HomeProvider({ children }: { children: React.ReactNode }) {
  const [homeKey, setHomeKey] = useState(0);
  const goHome = useCallback(() => setHomeKey((k) => k + 1), []);
  return (
    <HomeContext.Provider value={{ homeKey, goHome }}>
      {children}
    </HomeContext.Provider>
  );
}

export function useHome() {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error('useHome must be used within HomeProvider');
  return ctx;
}
