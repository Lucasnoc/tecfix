import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  Users,
  Settings,
  LucideIcon
} from 'lucide-react';
import logo2 from '../assets/logo3.png';
import { supabase } from '../supabaseClient';

interface MenuItem {
  id: string;
  name: string;
  icon: LucideIcon;
}

interface LayoutProps {
  children: React.ReactNode;
  activeItem: string;
  onActiveItemChange: (id: string) => void;
}

const navItems: MenuItem[] = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { id: 'os', name: 'Ordens de Serviço', icon: ClipboardList },
  { id: 'clientes', name: 'Clientes', icon: Users },
  { id: 'config', name: 'Configurações', icon: Settings }
];

export default function Layout({ children, activeItem, onActiveItemChange }: LayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (theme === 'dark' || (!theme && systemPrefersDark)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const isDarkActive = document.documentElement.classList.toggle('dark');
    setIsDark(isDarkActive);
    localStorage.setItem('theme', isDarkActive ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-zinc-950 transition-colors duration-200 text-gray-900 dark:text-zinc-100">
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-200 md:hidden ${isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        onClick={() => setIsMobileOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-[#f05451] text-white transition-transform duration-300 md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-black/5">
          <div className="flex items-center gap-3 px-2 shrink-0">
            <img src={logo2} alt="TecFix" className="w-18 h-18 object-contain" />
            <span className="text-white font-bold text-2xl">TecFix</span>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1 rounded-lg hover:bg-black/10 md:hidden text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onActiveItemChange(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-black/10'
                  }`}
              >
                <Icon className="w-4.5 h-4.5 text-white" />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1 bg-black/5">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
          >
            {isDark ? <Sun className="w-5 h-5 text-white" /> : <Moon className="w-5 h-5 text-white" />}
            <span>{isDark ? 'Tema Claro' : 'Tema Escuro'}</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 text-white" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:pl-64 bg-gray-50 dark:bg-zinc-950 min-h-screen w-full transition-colors duration-200">
        <header className="h-16 flex items-center px-6 bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 md:hidden">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 md:hidden text-gray-600"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
