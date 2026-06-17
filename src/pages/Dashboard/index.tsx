import React, { useState, useEffect } from 'react';
import { Users, ClipboardList, AlertCircle, DollarSign, TrendingUp, CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { format, addMonths, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Date>(startOfMonth(new Date()));
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [navDate, setNavDate] = useState<Date>(startOfMonth(new Date()));
  const [dashboardData, setDashboardData] = useState({
    totalClientes: 0,
    totalOS: 0,
    osPendentes: 0,
    faturamentoTotal: 0,
    ticketMedio: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const primeiroDia = startOfMonth(selectedDate).toISOString();
        const ultimoDia = endOfMonth(selectedDate).toISOString();

        const { count: countClientes } = await supabase
          .from('clientes')
          .select('id', { count: 'exact', head: true });

        const { count: countOS } = await supabase
          .from('ordens_servico')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', primeiroDia)
          .lte('created_at', ultimoDia);

        const { count: countPendentes } = await supabase
          .from('ordens_servico')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'Pendente')
          .gte('created_at', primeiroDia)
          .lte('created_at', ultimoDia);

        const { data: faturamentoData } = await supabase
          .from('ordens_servico')
          .select('valor')
          .eq('status', 'Finalizada')
          .gte('created_at', primeiroDia)
          .lte('created_at', ultimoDia);

        const totalCalculado = (faturamentoData || []).reduce((acc: number, item: any) => acc + (item.valor || 0), 0);
        const countFinalizadas = (faturamentoData || []).length;
        const ticketMedioCalculado = countFinalizadas > 0 ? totalCalculado / countFinalizadas : 0;

        setDashboardData({
          totalClientes: countClientes || 0,
          totalOS: countOS || 0,
          osPendentes: countPendentes || 0,
          faturamentoTotal: totalCalculado,
          ticketMedio: ticketMedioCalculado
        });
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedDate]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];

  const cards = [
    {
      title: 'Total de Clientes',
      value: isLoading ? null : String(dashboardData.totalClientes),
      icon: Users,
      iconColor: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-500/10'
    },
    {
      title: 'Total de OS',
      value: isLoading ? null : String(dashboardData.totalOS),
      icon: ClipboardList,
      iconColor: 'text-violet-600 dark:text-violet-400',
      bgColor: 'bg-violet-50 dark:bg-violet-500/10'
    },
    {
      title: 'OS Pendentes',
      value: isLoading ? null : String(dashboardData.osPendentes),
      icon: AlertCircle,
      iconColor: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-500/10'
    },
    {
      title: 'Faturamento Mensal',
      value: isLoading ? null : formatCurrency(dashboardData.faturamentoTotal),
      icon: DollarSign,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10'
    },
    {
      title: 'Ticket Médio',
      value: isLoading ? null : formatCurrency(dashboardData.ticketMedio),
      icon: TrendingUp,
      iconColor: 'text-sky-600 dark:text-sky-400',
      bgColor: 'bg-sky-50 dark:bg-sky-500/10'
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Painel de Controle
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Visão geral do sistema e ordens de serviço
          </p>
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setNavDate(selectedDate);
              setIsMonthPickerOpen((prev) => !prev);
            }}
            className="flex items-center gap-2 px-3 py-2 bg-transparent border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] outline-none text-sm cursor-pointer transition-all duration-150"
          >
            <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="capitalize">
              {format(selectedDate, "MMMM 'de' yyyy", { locale: ptBR })}
            </span>
          </button>

          {isMonthPickerOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsMonthPickerOpen(false)}
              />
              <div className="absolute right-0 mt-2 z-50 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-4 w-64 origin-top-right">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={() => setNavDate((prev) => subMonths(prev, 12))}
                    className="h-7 w-7 flex items-center justify-center rounded-md border border-gray-200 dark:border-zinc-700 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-600 dark:text-gray-400"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {navDate.getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNavDate((prev) => addMonths(prev, 12))}
                    className="h-7 w-7 flex items-center justify-center rounded-md border border-gray-200 dark:border-zinc-700 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-600 dark:text-gray-400"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {months.map((monthName, idx) => {
                    const isSelected =
                      selectedDate.getMonth() === idx &&
                      selectedDate.getFullYear() === navDate.getFullYear();
                    return (
                      <button
                        key={monthName}
                        type="button"
                        onClick={() => {
                          const newDate = new Date(navDate.getFullYear(), idx, 1);
                          setSelectedDate(newDate);
                          setIsMonthPickerOpen(false);
                        }}
                        className={`py-2 rounded-lg text-sm font-medium transition-colors ${isSelected
                          ? 'bg-[#f05451] text-white'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
                          }`}
                      >
                        {monthName}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-zinc-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const today = startOfMonth(new Date());
                      setSelectedDate(today);
                      setNavDate(today);
                      setIsMonthPickerOpen(false);
                    }}
                    className="text-xs font-semibold text-[#f05451] hover:text-[#d94846] transition-colors"
                  >
                    Mês Atual
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-[#f05451]/20 shadow-sm rounded-xl dark:bg-zinc-900 dark:border-[#f05451]/30 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg shrink-0 ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
              </div>
              <div className="mt-4">
                {card.value === null ? (
                  <div className="h-8 w-16 bg-gray-200 dark:bg-zinc-800 animate-pulse rounded-md"></div>
                ) : (
                  <span className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                    {card.value}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
