import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { initialData } from './data';
import type { DemoData } from './data';

const storageKey = 'deskcommcrm-demo-v2';
const defaults = initialData();

function readDemo() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) return { ...defaults, ...JSON.parse(saved) } as DemoData;
  } catch {
    // A sessão continua utilizável em memória quando o navegador bloqueia o armazenamento.
  }
  return defaults;
}

const DemoContext = createContext<{
  data: DemoData;
  setData: Dispatch<SetStateAction<DemoData>>;
  notify: (text: string) => void;
  reset: () => void;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(readDemo);
  const [toast, setToast] = useState('');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // O estado em memória continua disponível até fechar a página.
    }
  }, [data]);

  useEffect(() => () => clearTimeout(timeout.current), []);

  const notify = useCallback((text: string) => {
    clearTimeout(timeout.current);
    setToast(text);
    timeout.current = setTimeout(() => setToast(''), 3600);
  }, []);

  function reset() {
    setData(initialData());
    notify('Dados da demo restaurados.');
  }

  return (
    <DemoContext.Provider value={{ data, setData, notify, reset }}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && <div className="toast">{toast}</div>}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('DemoProvider deve envolver as telas.');
  return context;
}
