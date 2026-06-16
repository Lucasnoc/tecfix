import React, { useState, useEffect } from 'react';
import { Users, ClipboardList, AlertCircle, DollarSign, TrendingUp } from 'lucide-react';
import { supabase } from '../../supabaseClient';

export default function Dashboard() {
  const getCurrentMonthString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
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
        const [year, month] = selectedMonth.split('-');
        const primeiroDia = `${year}-${month}-01T00:00:00.000Z`;
        const lastDayDate = new Date(Number(year), Number(month), 0);
        const lastDayString = String(lastDayDate.getDate()).padStart(2, '0');
        const ultimoDia = `${year}-${month}-${lastDayString}T23:59:59.999Z`;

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
  }, [selectedMonth]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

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
      title: 'Faturamento Total',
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
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Painel de Controle
          </h1>
          <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">
            Visão geral do sistema e ordens de serviço
          </p>
        </div>

        <div>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-md px-3 py-1.5 outline-none focus:ring-[#f05451] focus:border-[#f05451]"
          />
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

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-2/3 bg-white dark:bg-zinc-955 border border-gray-200 dark:border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Evolução do Faturamento (Últimos 6 meses)
          </h2>
          <div className="h-[300px] flex items-center justify-center border border-dashed border-gray-300 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-900/50">
            <span className="text-gray-500 dark:text-gray-400">
              Área do Gráfico (Recharts)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
