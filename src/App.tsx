import { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import OrdensServico from './pages/OrdensServico';
import Clientes from './pages/Clientes';
import Configuracoes from './pages/Configuracoes';
import Login from './pages/Login';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setIsInitializing(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-[#f05451]" />
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" richColors theme="system" />
      {!session ? (
        <Login />
      ) : (
        <Layout activeItem={currentPage} onActiveItemChange={setCurrentPage}>
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'os' && <OrdensServico />}
          {currentPage === 'clientes' && <Clientes />}
          {currentPage === 'config' && <Configuracoes />}
        </Layout>
      )}
    </>
  );
}
