import React, { useState, useEffect } from 'react';
import { Settings, Activity, User, FileText, History, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader2, Plus, Pencil, Trash2, X } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { supabase } from '../../supabaseClient';
import { Calendar } from '../../components/ui/calendar';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../../components/ui/accordion';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '../../components/ui/pagination';

export default function Configuracoes() {
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'OS' | 'CLIENTE'>('OS');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const [userItemsPerPage, setUserItemsPerPage] = useState(5);

  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isDeleteUserModalOpen, setIsDeleteUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'Admin' | 'Leitura e Escrita'>('Leitura e Escrita');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'Admin' | 'Leitura e Escrita'>('Leitura e Escrita');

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

  const fetchUsuarios = async () => {
    setIsUserLoading(true);
    try {
      const { data, error } = await supabase
        .from('usuarios_sistema')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(error.message);
        return;
      }

      setUsuarios(data || []);
    } catch (err) {
      toast.error('Erro ao buscar usuários.');
    } finally {
      setIsUserLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchUsuarios();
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

  const formatLogDateEnxuta = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month} às ${hours}:${minutes}`;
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

  const removeAccents = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const filteredLogs = logs.filter((log) => {
    const matchesTab = log.tipo_entidade === activeTab;
    const searchTerm = removeAccents(searchQuery.toLowerCase());
    const matchesQuery =
      searchQuery === '' ||
      removeAccents(log.cliente_nome || '').toLowerCase().includes(searchTerm) ||
      removeAccents(String(log.entidade_id || '')).toLowerCase().includes(searchTerm);
    const matchesRange = isLogWithinRange(log.created_at, dateRange);

    return matchesTab && matchesQuery && matchesRange;
  });

  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalUserItems = usuarios.length;
  const totalUserPages = Math.ceil(totalUserItems / userItemsPerPage);
  const paginatedUsuarios = usuarios.slice((userCurrentPage - 1) * userItemsPerPage, userCurrentPage * userItemsPerPage);

  const logsLast24h = logs.filter((log) => {
    const logDate = new Date(log.created_at);
    const oneDayAgo = new Date();
    oneDayAgo.setHours(oneDayAgo.getHours() - 24);
    return logDate >= oneDayAgo;
  }).length;

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('usuarios_sistema')
        .insert([{ email: newEmail, role: newRole }]);
      if (error) {
        toast.error('Erro ao criar usuário: ' + error.message);
      } else {
        toast.success('Usuário criado com sucesso!');
        setIsNewUserModalOpen(false);
        fetchUsuarios();
      }
    } catch (err) {
      toast.error('Erro ao criar usuário.');
    }
  };

  const handleOpenEditUser = (u: any) => {
    setSelectedUser(u);
    setEditEmail(u.email);
    setEditRole(u.role);
    setIsEditUserModalOpen(true);
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      const { error } = await supabase
        .from('usuarios_sistema')
        .update({ role: editRole })
        .eq('id', selectedUser.id);
      if (error) {
        toast.error('Erro ao atualizar usuário: ' + error.message);
      } else {
        toast.success('Usuário atualizado com sucesso!');
        setIsEditUserModalOpen(false);
        fetchUsuarios();
      }
    } catch (err) {
      toast.error('Erro ao atualizar usuário.');
    }
  };

  const handleOpenDeleteUser = (u: any) => {
    setSelectedUser(u);
    setIsDeleteUserModalOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      const { error } = await supabase
        .from('usuarios_sistema')
        .delete()
        .eq('id', selectedUser.id);
      if (error) {
        toast.error('Erro ao excluir usuário: ' + error.message);
      } else {
        toast.success('Usuário excluído com sucesso!');
        setIsDeleteUserModalOpen(false);
        fetchUsuarios();
      }
    } catch (err) {
      toast.error('Erro ao excluir usuário.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Configurações e Logs
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Acompanhe o histórico de atividades e auditoria do sistema
          </p>
        </div>
      </div>

      <div className="mb-8 max-w-sm">
        <div className="bg-white border border-[#f05451]/20 shadow-sm rounded-xl dark:bg-zinc-900 dark:border-[#f05451]/30 p-6 flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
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
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span>Gestão de Usuários</span>
          </div>
          <button
            onClick={() => {
              setNewEmail('');
              setNewRole('Leitura e Escrita');
              setIsNewUserModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo Usuário
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden p-4">
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm table-fixed min-w-[700px]">
              <thead className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[40%]">E-mail</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[30%]">Nível de Acesso</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[20%]">Data de Cadastro</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[10%] text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                {isUserLoading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center">
                      <div className="flex justify-center items-center gap-2 text-gray-500">
                        <Loader2 className="w-5 h-5 animate-spin text-[#f05451]" />
                        <span>Carregando usuários...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <>
                    {paginatedUsuarios.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors duration-150 border-b border-gray-200 dark:border-zinc-800">
                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium truncate">
                          {u.email}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.role === 'Admin'
                            ? 'bg-red-50 text-[#f05451] dark:bg-red-950/20 dark:text-red-400'
                            : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                          {formatLogDate(u.created_at)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEditUser(u)}
                              className="flex items-center justify-center p-2 rounded-md border border-gray-600 text-gray-600 dark:border-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenDeleteUser(u)}
                              className="flex items-center justify-center p-2 rounded-md border border-[#f05451] text-[#f05451] hover:bg-[#f05451] hover:text-white transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {paginatedUsuarios.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                          Nenhum usuário cadastrado.
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4 md:hidden mb-6">
            {isUserLoading ? (
              <div className="flex justify-center items-center gap-2 text-gray-500 py-10">
                <Loader2 className="w-5 h-5 animate-spin text-[#f05451]" />
                <span>Carregando usuários...</span>
              </div>
            ) : (
              <>
                {paginatedUsuarios.map((u) => (
                  <div key={u.id} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-gray-900 dark:text-white truncate max-w-[70%]">
                        {u.email}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.role === 'Admin'
                        ? 'bg-red-50 text-[#f05451] dark:bg-red-955/20 dark:text-red-400'
                        : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}>
                        {u.role}
                      </span>
                    </div>

                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Cadastrado em: {formatLogDate(u.created_at)}
                    </div>

                    <div className="border-t border-gray-100 dark:border-zinc-800 pt-3 flex items-center justify-center gap-4">
                      <button
                        onClick={() => handleOpenEditUser(u)}
                        className="flex items-center justify-center p-2 rounded-md border border-gray-600 text-gray-600 dark:border-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors w-1/2"
                      >
                        <Pencil className="w-4 h-4 mr-1.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={() => handleOpenDeleteUser(u)}
                        className="flex items-center justify-center p-2 rounded-md border border-[#f05451] text-[#f05451] hover:bg-[#f05451] hover:text-white transition-colors w-1/2"
                      >
                        <Trash2 className="w-4 h-4 mr-1.5" />
                        <span>Excluir</span>
                      </button>
                    </div>
                  </div>
                ))}
                {paginatedUsuarios.length === 0 && (
                  <div className="p-8 text-center text-gray-400 dark:text-gray-500 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm">
                    Nenhum usuário cadastrado.
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between w-full py-4 gap-4">
            <div className="flex-1 flex justify-center sm:justify-start text-sm text-gray-500 text-center sm:text-left">
              <span>
                Mostrando {totalUserItems === 0 ? 0 : (userCurrentPage - 1) * userItemsPerPage + 1} a {Math.min(userCurrentPage * userItemsPerPage, totalUserItems)} de {totalUserItems} resultados
              </span>
            </div>
            <div className="flex-1 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setUserCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={userCurrentPage === 1}
                      className="cursor-pointer"
                    />
                  </PaginationItem>
                  <PaginationItem className="hidden sm:inline-flex">
                    <PaginationLink isActive>{userCurrentPage}</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setUserCurrentPage(prev => Math.min(prev + 1, totalUserPages))}
                      disabled={userCurrentPage === totalUserPages || totalUserPages === 0}
                      className="cursor-pointer"
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
            <div className="flex-1 flex justify-center sm:justify-end items-center gap-2 text-sm text-gray-500">
              <select
                value={userItemsPerPage}
                onChange={(e) => {
                  setUserItemsPerPage(Number(e.target.value));
                  setUserCurrentPage(1);
                }}
                className="bg-transparent border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 rounded-md text-sm focus:ring-[#f05451] focus:border-[#f05451] px-2 py-1 outline-none"
              >
                <option value={5} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">5 por página</option>
                <option value={10} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">10 por página</option>
                <option value={15} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">15 por página</option>
              </select>
            </div>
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
                  ? 'bg-white dark:bg-zinc-950 shadow-sm text-gray-900 dark:text-white font-medium rounded-md px-4 py-1.5 transition-all text-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-4 py-1.5 transition-all text-sm'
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
                  ? 'bg-white dark:bg-zinc-900 shadow-sm text-gray-900 dark:text-white font-medium rounded-md px-4 py-1.5 transition-all text-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white px-4 py-1.5 transition-all text-sm'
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
                  <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{getRangeText()}</span>
                </div>
              </button>

              {isCalendarOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsCalendarOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-50 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-4 overflow-hidden transform origin-top-right transition-all text-gray-900 dark:text-white">
                    <Calendar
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
                        className="text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all duration-150"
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

        <div className="rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden p-4">
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm table-fixed min-w-[700px]">
              <thead className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[20%]">Ação</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[20%]">Referência</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[30%]">Cliente</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[15%]">Responsável</th>
                  <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 w-[15%]">Data/Hora</th>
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
                        <td className="px-6 py-4 truncate">
                          {log.acao === 'CRIACAO' || log.acao === 'Criação' ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-955/30 dark:text-emerald-400">
                              Criação
                            </span>
                          ) : log.acao === 'EXCLUSAO' || log.acao === 'Exclusão' ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 dark:bg-red-955/30 dark:text-red-400">
                              Exclusão
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                              Modificação
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 truncate">
                          <div className="flex items-center gap-2 text-gray-900 dark:text-white font-medium">
                            {log.tipo_entidade === 'OS' ? (
                              <FileText className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                            ) : (
                              <User className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" />
                            )}
                            <span>{formatShortId(log.entidade_id, log.tipo_entidade === 'OS' ? 'OS' : 'CLI')}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium truncate">
                          {log.cliente_nome || '-'}
                        </td>
                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400 truncate">
                          {log.usuario_email ? log.usuario_email.split('@')[0] : ''}
                        </td>
                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400 truncate">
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
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden block mb-6">
            {isLoading ? (
              <div className="flex justify-center items-center gap-2 text-gray-500 py-10">
                <Loader2 className="w-5 h-5 animate-spin text-[#f05451]" />
                <span>Carregando logs...</span>
              </div>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {paginatedLogs.map((log) => (
                  <AccordionItem key={log.id} value={log.id}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3 w-full text-left">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${log.acao === 'CRIACAO' || log.acao === 'Criação'
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                          : log.acao === 'EXCLUSAO' || log.acao === 'Exclusão'
                            ? 'bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400'
                            : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                          }`}>
                          {log.acao === 'CRIACAO' || log.acao === 'Criação' ? 'Criação' : log.acao === 'EXCLUSAO' || log.acao === 'Exclusão' ? 'Exclusão' : 'Modificação'}
                        </span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {log.tipo_entidade === 'OS' ? 'Ordem de Serviço' : 'Cliente'}
                        </span>
                        <span className="text-xs text-gray-500 ml-auto mr-2">
                          {formatLogDateEnxuta(log.created_at)}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-1.5 text-xs text-gray-650 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-zinc-800">
                        <div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Cliente:</span> {log.cliente_nome || '-'}
                        </div>
                        <div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Responsável:</span> {log.usuario_email ? log.usuario_email.split('@')[0] : ''}
                        </div>
                        <div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Referência:</span> {formatShortId(log.entidade_id, log.tipo_entidade === 'OS' ? 'OS' : 'CLI')}
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
                {paginatedLogs.length === 0 && (
                  <div className="p-8 text-center text-gray-400 dark:text-gray-500">
                    Nenhum log de auditoria encontrado.
                  </div>
                )}
              </Accordion>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between w-full py-4 gap-4">
            <div className="flex-1 flex justify-center sm:justify-start text-sm text-gray-500 text-center sm:text-left">
              <span>
                Mostrando {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} resultados
              </span>
            </div>
            <div className="flex-1 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="cursor-pointer"
                    />
                  </PaginationItem>
                  <PaginationItem className="hidden sm:inline-flex">
                    <PaginationLink isActive>{currentPage}</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages || totalPages === 0}
                      className="cursor-pointer"
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
            <div className="flex-1 flex justify-center sm:justify-end items-center gap-2 text-sm text-gray-500">
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent border border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-gray-300 rounded-md text-sm focus:ring-[#f05451] focus:border-[#f05451] px-2 py-1 outline-none"
              >
                <option value={5} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">5 por página</option>
                <option value={10} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">10 por página</option>
                <option value={15} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">15 por página</option>
                <option value={30} className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">30 por página</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {isNewUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsNewUserModalOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-950 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Novo Usuário do Sistema
              </h2>
              <button
                onClick={() => setIsNewUserModalOpen(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="exemplo@tecfix.com"
                  className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] rounded-xl outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Nível de Acesso
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'Admin' | 'Leitura e Escrita')}
                  className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] rounded-xl outline-none text-sm"
                >
                  <option value="Leitura e Escrita" className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">Leitura e Escrita</option>
                  <option value="Admin" className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-zinc-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsNewUserModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:hover:bg-zinc-700 rounded-xl transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsEditUserModalOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-950 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Editar Usuário
              </h2>
              <button
                onClick={() => setIsEditUserModalOpen(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  E-mail (Não editável)
                </label>
                <input
                  type="email"
                  disabled
                  value={editEmail}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-800 text-gray-500 dark:text-gray-400 rounded-xl outline-none text-sm cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Nível de Acesso
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as 'Admin' | 'Leitura e Escrita')}
                  className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#f05451] focus:border-[#f05451] rounded-xl outline-none text-sm"
                >
                  <option value="Leitura e Escrita" className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">Leitura e Escrita</option>
                  <option value="Admin" className="bg-white dark:bg-zinc-900 text-gray-900 dark:text-white">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-zinc-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditUserModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:hover:bg-zinc-700 rounded-xl transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteUserModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsDeleteUserModalOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              Confirmar Exclusão
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Tem certeza de que deseja excluir o usuário <span className="font-semibold text-gray-900 dark:text-white">{selectedUser.email}</span>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteUserModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:text-gray-300 dark:hover:bg-zinc-700 rounded-xl transition-all duration-200"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteUser}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
