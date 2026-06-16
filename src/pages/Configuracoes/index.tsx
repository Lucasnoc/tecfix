import React, { useState, useEffect } from 'react';
import { Settings, Activity, User, FileText, History, ChevronLeft, ChevronRight, Calendar, Loader2 } from 'lucide-react';
import { DayPicker, DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { supabase } from '../../supabaseClient';
import 'react-day-picker/dist/style.css';

export default function Configuracoes() {
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'OS' | 'CLIENTE'>('OS');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('logs_auditoria')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(error.message);
        return;
      }

      setLogs(data || []);
    } catch (err) {
      toast.error('Erro ao buscar logs.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatShortId = (id: string, prefix: 'OS' | 'CLI') => {
    if (!id) return '';
    return `${prefix}-${id.slice(0, 4).toUpperCase()}`;
  };

  const formatLogDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} às ${hours}:${minutes}`;
  };

  const getRangeText = () => {
    if (!dateRange) return 'Selecione um período';
    const { from, to } = dateRange;
    if (from && to) {
      return `${format(from, "d MMM, yyyy", { locale: ptBR })} - ${format(to, "d MMM, yyyy", { locale: ptBR })}`;
    }
    if (from) {
      return format(from, "d MMM, yyyy", { locale: ptBR });
    }
    return 'Selecione um período';
  };

  const isLogWithinRange = (logDateString: string, range: DateRange | undefined) => {
    if (!range) return true;
    const logDate = new Date(logDateString);
    if (range.from) {
      const fromDate = new Date(range.from);
      fromDate.setHours(0, 0, 0, 0);
      if (logDate < fromDate) return false;
    }
    if (range.to) {
      const toDate = new Date(range.to);
      toDate.setHours(23, 59, 59, 999);
      if (logDate > toDate) return false;
    }
    return true;
  };

  const filteredLogs = logs.filter((log) => {
    const matchesTab = log.tipo_entidade === activeTab;
    const matchesQuery =
      searchQuery === '' ||
      (log.cliente_nome || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(log.entidade_id || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRange = isLogWithinRange(log.created_at, dateRange);

    return matchesTab && matchesQuery && matchesRange;
  });

  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const emptyRowsCount = itemsPerPage - paginatedLogs.length;

  const logsLast24h = logs.filter((log) => {
    const logDate = new Date(log.created_at);
    const oneDayAgo = new Date();
    oneDayAgo.setHours(oneDayAgo.getHours() - 24);
    return logDate >= oneDayAgo;
  }).length;

  const activeUsersCount = new Set(logs.map((log) => log.usuario_email).filter(Boolean)).size || 1;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Settings className="w-8 h-8 text-[#f05451] shrink-0" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Configurações e Logs
          </h1>
          <p className="text-sm text-gray-555 dark:text-gray-400 mt-1">
            Acompanhe o histórico de atividades e auditoria do sistema
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white border border-[#f05451]/20 shadow-sm rounded-xl dark:bg-zinc-900 dark:border-[#f05451]/30 p-6 flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-555 dark:text-gray-400">
              Logs Registrados (24h)
            </span>
            <div className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              {logsLast24h}
            </div>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl">
            <Activity className="w-6 h-6 text-[#f05451]" />
          </div>
        </div>

        <div className="bg-white border border-[#f05451]/20 shadow-sm rounded-xl dark:bg-zinc-900 dark:border-[#f05451]/30 p-6 flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-555 dark:text-gray-400">
              Usuários Ativos
            </span>
            <div className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              {activeUsersCount}
            </div>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl">
            <User className="w-6 h-6 text-[#f05451]" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
          <History className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <span>Logs de Auditoria</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="bg-gray-100/50 dark:bg-zinc-800/50 p-1 rounded-lg inline-flex">
            <button
              onClick={() => {
                setActiveTab('OS');
                setCurrentPage(1);
              }}
              className={
                activeTab === 'OS'
                  ? 'bg-white dark:bg-zinc-955 shadow-sm text-gray-900 dark:text-white font-medium rounded-md px-4 py-1.5 transition-all text-sm'
                  : 'text-gray-555 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-4 py-1.5 transition-all text-sm'
              }
            >
              Ordens de Serviço
            </button>
            <button
              onClick={() => {
                setActiveTab('CLIENTE');
                setCurrentPage(1);
              }}
              className={
                activeTab === 'CLIENTE'
                  ? 'bg-white dark:bg-zinc-955 shadow-sm text-gray-900 dark:text-white font-medium rounded-md px-4 py-1.5 transition-all text-sm'
                  : 'text-gray-555 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-4 py-1.5 transition-all text-sm'
              }
            >
              Clientes
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Buscar por Cliente ou ID"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-1.5 w-full sm:w-64 outline-none text-sm"
            />
            
            <div className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsCalendarOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] outline-none text-sm cursor-pointer transition-all duration-150 w-full sm:w-auto text-left justify-between"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{getRangeText()}</span>
                </div>
              </button>

              {isCalendarOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsCalendarOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-55 bg-white dark:bg-zinc-955 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-4 overflow-hidden transform origin-top-right transition-all text-gray-900 dark:text-white">
                    <DayPicker
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={(range) => {
                        setDateRange(range);
                        setCurrentPage(1);
                      }}
                      numberOfMonths={1}
                      locale={ptBR}
                    />
                    <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-zinc-800 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDateRange(undefined);
                          setCurrentPage(1);
                          setIsCalendarOpen(false);
                        }}
                        className="text-xs font-semibold text-gray-550 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all duration-150"
                      >
                        Limpar Período
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden min-h-[500px] flex flex-col justify-between">
          <div className="overflow-x-auto flex-1">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Ação</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Referência</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Cliente</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Responsável</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Data/Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex justify-center items-center gap-2 text-gray-500">
                        <Loader2 className="w-6 h-6 animate-spin text-[#f05451]" />
                        <span>Carregando logs...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <>
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors duration-150 border-b border-gray-200 dark:border-zinc-800">
                        <td className="px-6 py-4">
                          {log.acao === 'CRIACAO' ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-955/30 dark:text-emerald-400">
                              Criação
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                              Modificação
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-gray-900 dark:text-white font-medium">
                            {log.tipo_entidade === 'OS' ? (
                              <FileText className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                            ) : (
                              <User className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                            )}
                            <span>{formatShortId(log.entidade_id, log.tipo_entidade === 'OS' ? 'OS' : 'CLI')}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">
                          {log.cliente_nome || '-'}
                        </td>
                        <td className="px-6 py-4 text-gray-555 dark:text-gray-400">
                          {log.usuario_email ? log.usuario_email.split('@')[0] : ''}
                        </td>
                        <td className="px-6 py-4 text-gray-555 dark:text-gray-400">
                          {formatLogDate(log.created_at)}
                        </td>
                      </tr>
                    ))}
                    {paginatedLogs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                          Nenhum log de auditoria encontrado.
                        </td>
                      </tr>
                    )}
                    {emptyRowsCount > 0 && Array.from({ length: emptyRowsCount }).map((_, idx) => (
                      <tr key={`empty-${idx}`} className="h-[73px] border-b border-gray-200/50 dark:border-zinc-800/50">
                        <td colSpan={5} className="px-6 py-4">&nbsp;</td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 border-t border-gray-200 dark:border-zinc-800">
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <span>
                Mostrando {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} resultados
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 rounded-md text-sm focus:ring-[#f05451] focus:border-[#f05451] ml-4 px-2 py-1 outline-none"
              >
                <option value={5} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">5 por página</option>
                <option value={10} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">10 por página</option>
                <option value={15} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">15 por página</option>
                <option value={30} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">30 por página</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="flex items-center justify-center p-2 rounded-xl border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors duration-150 bg-transparent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="flex items-center justify-center p-2 rounded-xl border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors duration-150 bg-transparent"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
