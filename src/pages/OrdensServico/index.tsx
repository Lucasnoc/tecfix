import React, { useState, useEffect } from 'react';
import { Filter, Plus, Pencil, Trash2, X, Loader2, CalendarIcon } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import NovaOSModal from '../../components/NovaOSModal';
import { supabase } from '../../supabaseClient';
import { registerLog } from '../../utils/auditLogger';
import { Calendar } from '../../components/ui/calendar';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '../../components/ui/pagination';

interface OrdemServico {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  descricao: string;
  valor: number;
  status: 'Pendente' | 'Em Andamento' | 'Finalizada' | 'Cancelada';
  created_at: string;
  clientes?: { nome: string };
}

export default function OrdensServico() {
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [clientes, setClientes] = useState<{ id: string; nome: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [filterInput, setFilterInput] = useState({ cliente: '', descricao: '', status: 'Todos', tempoPendente: 'Qualquer tempo' });
  const [appliedFilter, setAppliedFilter] = useState({ cliente: '', descricao: '', status: 'Todos', tempoPendente: 'Qualquer tempo' });

  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [appliedDateFrom, setAppliedDateFrom] = useState<Date | undefined>(undefined);
  const [appliedDateTo, setAppliedDateTo] = useState<Date | undefined>(undefined);
  const [isDateFromOpen, setIsDateFromOpen] = useState(false);
  const [isDateToOpen, setIsDateToOpen] = useState(false);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [osToEdit, setOsToEdit] = useState<OrdemServico | null>(null);
  const [editDescricao, setEditDescricao] = useState('');
  const [editValor, setEditValor] = useState('');
  const [editStatus, setEditStatus] = useState<OrdemServico['status']>('Pendente');

  const fetchOrdens = async () => {
    setIsLoading(true);
    try {
      let query = supabase.from('ordens_servico').select('*, clientes!inner(nome)').order('created_at', { ascending: false });

      if (appliedFilter.cliente) query = query.ilike('clientes.nome', `%${appliedFilter.cliente}%`);
      if (appliedFilter.descricao) query = query.ilike('descricao', `%${appliedFilter.descricao}%`);
      if (appliedFilter.status !== 'Todos') query = query.eq('status', appliedFilter.status);

      if (appliedFilter.tempoPendente !== 'Qualquer tempo') {
        const dias = parseInt(appliedFilter.tempoPendente.replace(/\D/g, ''));
        if (!isNaN(dias)) {
          const dataLimite = new Date();
          dataLimite.setDate(dataLimite.getDate() - dias);
          query = query.lte('created_at', dataLimite.toISOString());
        }
      }

      if (appliedDateFrom) {
        const from = new Date(appliedDateFrom);
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      }
      if (appliedDateTo) {
        const to = new Date(appliedDateTo);
        to.setHours(23, 59, 59, 999);
        query = query.lte('created_at', to.toISOString());
      }

      const { data, error } = await query;

      if (error) {
        toast.error(error.message);
        return;
      }

      const formatted = (data || []).map((item: any) => ({
        id: item.id,
        cliente_id: item.cliente_id,
        cliente_nome: item.clientes?.nome || 'Cliente não encontrado',
        descricao: item.descricao,
        valor: item.valor,
        status: item.status,
        created_at: item.created_at,
        clientes: item.clientes
      }));

      setOrdens(formatted);
    } catch (err) {
      toast.error('Erro ao buscar ordens de serviço.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClientes = async () => {
    try {
      const { data } = await supabase.from('clientes').select('id, nome');
      if (data) {
        setClientes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  useEffect(() => {
    fetchOrdens();
  }, [appliedFilter, appliedDateFrom, appliedDateTo]);

  const formatShortId = (id: string, prefix: 'OS' | 'CLI') => {
    if (!id) return '';
    return `${prefix}-${id.slice(0, 4).toUpperCase()}`;
  };

  const totalItems = ordens.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedItems = ordens.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const emptyRowsCount = itemsPerPage - paginatedItems.length;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleApplyFilters = () => {
    setAppliedFilter(filterInput);
    setAppliedDateFrom(dateFrom);
    setAppliedDateTo(dateTo);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    const cleared = { cliente: '', descricao: '', status: 'Todos', tempoPendente: 'Qualquer tempo' };
    setFilterInput(cleared);
    setAppliedFilter(cleared);
    setDateFrom(undefined);
    setDateTo(undefined);
    setAppliedDateFrom(undefined);
    setAppliedDateTo(undefined);
    setCurrentPage(1);
  };

  const handleCreateOS = async (data: { cliente_id: string; descricao: string; valor: number }) => {
    const clienteObj = clientes.find((c) => c.id === data.cliente_id);
    const nomeDoCliente = clienteObj?.nome || 'Desconhecido';
    try {
      const { data: insertedData, error } = await supabase
        .from('ordens_servico')
        .insert([
          {
            cliente_id: data.cliente_id,
            descricao: data.descricao,
            valor: data.valor,
            status: 'Pendente'
          }
        ])
        .select();

      if (error) {
        toast.error(error.message);
        return;
      }

      if (insertedData && insertedData.length > 0) {
        registerLog('OS', 'Criação', insertedData[0].id, nomeDoCliente);
      }

      setIsModalOpen(false);
      toast.success('Ordem de serviço cadastrada com sucesso!');
      fetchOrdens();
    } catch (err) {
      toast.error('Erro ao cadastrar nova ordem de serviço.');
    }
  };

  const handleOpenDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (itemToDelete) {
      const itemToDeleteObj = ordens.find((item) => item.id === itemToDelete);
      try {
        const { error } = await supabase
          .from('ordens_servico')
          .delete()
          .eq('id', itemToDelete);

        if (error) {
          toast.error(error.message);
          return;
        }

        if (itemToDeleteObj) {
          await registerLog('OS', 'Exclusão', itemToDeleteObj.id, itemToDeleteObj.clientes?.nome || 'Desconhecido');
        }

        setOrdens((prev) => prev.filter((item) => item.id !== itemToDelete));
        toast.success('Ordem de serviço excluída com sucesso!');
      } catch (err) {
        toast.error('Erro ao tentar excluir a ordem de serviço.');
      }
    }
    setIsDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const handleOpenEdit = (os: OrdemServico) => {
    setOsToEdit(os);
    setEditDescricao(os.descricao);
    setEditValor(String(os.valor));
    setEditStatus(os.status);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!osToEdit) return;

    try {
      const { error } = await supabase
        .from('ordens_servico')
        .update({
          descricao: editDescricao,
          valor: Number(editValor) || 0,
          status: editStatus
        })
        .eq('id', osToEdit.id);

      if (error) {
        toast.error(error.message);
        return;
      }

      registerLog('OS', 'Modificação', osToEdit.id, osToEdit.clientes?.nome || 'Desconhecido');

      setOrdens((prev) =>
        prev.map((item) =>
          item.id === osToEdit.id
            ? {
                ...item,
                descricao: editDescricao,
                valor: Number(editValor) || 0,
                status: editStatus
              }
            : item
        )
      );
      setIsEditModalOpen(false);
      setOsToEdit(null);
      toast.success('Ordem de serviço atualizada com sucesso!');
    } catch (err) {
      toast.error('Erro ao atualizar ordem de serviço.');
    }
  };

  const getStatusBadge = (status: OrdemServico['status']) => {
    switch (status) {
      case 'Finalizada':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-955/30 dark:text-emerald-400">
            Finalizada
          </span>
        );
      case 'Em Andamento':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-955/30 dark:text-amber-400">
            Em Andamento
          </span>
        );
      case 'Cancelada':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-955/30 dark:text-rose-400">
            Cancelada
          </span>
        );
      case 'Pendente':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
            Pendente
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Ordens de Serviço
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Gerencie e acompanhe os serviços cadastrados
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center w-full">
          <button
            onClick={() => setIsFiltersOpen((prev) => !prev)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl transition-all duration-150 shrink-0"
          >
            <Filter className="w-4 h-4" />
            <span>Filtros</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nova OS</span>
          </button>
        </div>

        {isFiltersOpen && (
          <div className="bg-gray-50 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 space-y-5 transform transition-all duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Cliente
                </label>
                <input
                  type="text"
                  value={filterInput.cliente}
                  onChange={(e) => setFilterInput({ ...filterInput, cliente: e.target.value })}
                  placeholder="Nome do cliente"
                  className="bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Descrição
                </label>
                <input
                  type="text"
                  value={filterInput.descricao}
                  onChange={(e) => setFilterInput({ ...filterInput, descricao: e.target.value })}
                  placeholder="Descrição do problema"
                  className="bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Status
                </label>
                <select
                  value={filterInput.status}
                  onChange={(e) => {
                    const statusVal = e.target.value;
                    setFilterInput((prev) => ({
                      ...prev,
                      status: statusVal,
                      tempoPendente: statusVal !== 'Todos' && statusVal !== 'Pendente' ? 'Qualquer tempo' : prev.tempoPendente
                    }));
                  }}
                  className="bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                >
                  <option value="Todos">Todos</option>
                  <option value="Pendente">Pendente</option>
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Finalizada">Finalizada</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Tempo Pendente
                </label>
                <select
                  value={filterInput.tempoPendente}
                  disabled={filterInput.status !== 'Todos' && filterInput.status !== 'Pendente'}
                  onChange={(e) => setFilterInput((prev) => ({ ...prev, tempoPendente: e.target.value }))}
                  className="bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="Qualquer tempo">Qualquer tempo</option>
                  <option value="Mais de 5 dias">Mais de 5 dias</option>
                  <option value="Mais de 10 dias">Mais de 10 dias</option>
                  <option value="Mais de 15 dias">Mais de 15 dias</option>
                  <option value="Mais de 30 dias">Mais de 30 dias</option>
                  <option value="Mais de 60 dias">Mais de 60 dias</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Data Inicial
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setIsDateFromOpen((p) => !p); setIsDateToOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2 w-full bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-lg focus:ring-[#f05451] focus:border-[#f05451] outline-none text-sm cursor-pointer transition-all text-left"
                  >
                    <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className={dateFrom ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>
                      {dateFrom ? format(dateFrom, 'dd/MM/yyyy') : 'Selecionar data'}
                    </span>
                    {dateFrom && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setDateFrom(undefined); }}
                        className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </button>
                  {isDateFromOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsDateFromOpen(false)} />
                      <div className="absolute left-0 top-full mt-1 z-50 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
                        <Calendar
                          mode="single"
                          selected={dateFrom}
                          onSelect={(d) => { setDateFrom(d); setIsDateFromOpen(false); }}
                          locale={ptBR}
                          disabled={dateTo ? { after: dateTo } : undefined}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Data Final
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setIsDateToOpen((p) => !p); setIsDateFromOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2 w-full bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-lg focus:ring-[#f05451] focus:border-[#f05451] outline-none text-sm cursor-pointer transition-all text-left"
                  >
                    <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className={dateTo ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>
                      {dateTo ? format(dateTo, 'dd/MM/yyyy') : 'Selecionar data'}
                    </span>
                    {dateTo && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setDateTo(undefined); }}
                        className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </button>
                  {isDateToOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsDateToOpen(false)} />
                      <div className="absolute left-0 top-full mt-1 z-50 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
                        <Calendar
                          mode="single"
                          selected={dateTo}
                          onSelect={(d) => { setDateTo(d); setIsDateToOpen(false); }}
                          locale={ptBR}
                          disabled={dateFrom ? { before: dateFrom } : undefined}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all duration-150"
              >
                Limpar Filtros
              </button>
              <button
                onClick={handleApplyFilters}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-150"
              >
                Aplicar Filtros
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-x-auto w-full hidden md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-gray-50 dark:bg-zinc-950/50 border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Cliente</th>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Descrição</th>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Valor</th>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Status</th>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Data de Criação</th>
              <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-20 text-center">
                  <div className="flex justify-center items-center gap-2 text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin text-[#f05451]" />
                    <span>Carregando ordens...</span>
                  </div>
                </td>
              </tr>
            ) : (
              <>
                {paginatedItems.map((os) => (
                  <tr key={os.id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors duration-150 border-b border-gray-200 dark:border-zinc-800">
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                      <div>
                        <div className="text-gray-900 dark:text-white">{os.cliente_nome}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 font-normal">{formatShortId(os.id, 'OS')}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 max-w-[240px] truncate" title={os.descricao}>
                      {os.descricao}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{formatCurrency(os.valor)}</td>
                    <td className="px-6 py-4">{getStatusBadge(os.status)}</td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{formatDate(os.created_at)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleOpenEdit(os)}
                          className="flex items-center justify-center p-2 rounded-md border border-gray-600 text-gray-600 dark:border-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Pencil className="w-[18px] h-[18px]" />
                        </button>
                        <button
                          onClick={() => handleOpenDelete(os.id)}
                          className="flex items-center justify-center p-2 rounded-md border border-[#f05451] text-[#f05451] hover:bg-[#f05451] hover:text-white transition-colors"
                        >
                          <Trash2 className="w-[18px] h-[18px]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                      Nenhuma ordem de serviço encontrada.
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 md:hidden">
        {isLoading ? (
          <div className="flex justify-center items-center gap-2 text-gray-500 py-20">
            <Loader2 className="w-6 h-6 animate-spin text-[#f05451]" />
            <span>Carregando ordens...</span>
          </div>
        ) : (
          <>
            {paginatedItems.map((os) => (
              <div key={os.id} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{os.cliente_nome}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatShortId(os.id, 'OS')}</div>
                  </div>
                  <div>{getStatusBadge(os.status)}</div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2" title={os.descricao}>
                  {os.descricao}
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(os.valor)}</span>
                  <span className="text-xs text-gray-500">{formatDate(os.created_at)}</span>
                </div>
                <hr className="border-gray-100 dark:border-zinc-800" />
                <div className="flex justify-end gap-4 mt-2">
                  <button
                    onClick={() => handleOpenEdit(os)}
                    className="flex items-center justify-center p-2 rounded-md border border-gray-600 text-gray-600 dark:border-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <Pencil className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    onClick={() => handleOpenDelete(os.id)}
                    className="flex items-center justify-center p-2 rounded-md border border-[#f05451] text-[#f05451] hover:bg-[#f05451] hover:text-white transition-colors"
                  >
                    <Trash2 className="w-[18px] h-[18px]" />
                  </button>
                </div>
              </div>
            ))}
            {paginatedItems.length === 0 && (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm">
                Nenhuma ordem de serviço encontrada.
              </div>
            )}
          </>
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

      <NovaOSModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateOS} 
      />

      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsEditModalOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Editar Ordem de Serviço {osToEdit ? `(${formatShortId(osToEdit.id, 'OS')})` : ''}
              </h2>
              <button 
                onClick={() => setIsEditModalOpen(false)} 
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col flex-1">
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                    Cliente
                  </label>
                  <input
                    type="text"
                    disabled
                    value={osToEdit?.cliente_nome || ''}
                    className="w-full px-4 py-2.5 bg-gray-55 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-500 rounded-xl focus:outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                    Descrição do Problema
                  </label>
                  <textarea
                    required
                    value={editDescricao}
                    onChange={(e) => setEditDescricao(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                    Valor Estimado (R$)
                  </label>
                  <input
                    type="number"
                    required
                    value={editValor}
                    onChange={(e) => setEditValor(e.target.value)}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrdemServico['status'])}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  >
                    <option value="Pendente" className="bg-white dark:bg-zinc-900">Pendente</option>
                    <option value="Em Andamento" className="bg-white dark:bg-zinc-900">Em Andamento</option>
                    <option value="Finalizada" className="bg-white dark:bg-zinc-900">Finalizada</option>
                    <option value="Cancelada" className="bg-white dark:bg-zinc-900">Cancelada</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all duration-150"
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

      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsDeleteDialogOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Confirmar Exclusão
              </h2>
              <button 
                onClick={() => setIsDeleteDialogOpen(false)} 
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Tem certeza que deseja excluir a ordem de serviço {itemToDelete ? formatShortId(itemToDelete, 'OS') : ''}? Esta ação não poderá ser desfeita.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all duration-150"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
