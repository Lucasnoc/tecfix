import React, { useState, useEffect } from 'react';
import { Plus, MapPin, ChevronLeft, ChevronRight, Filter, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import NovoClienteModal from '../../components/NovoClienteModal';
import { supabase } from '../../supabaseClient';

interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
  created_at: string;
}

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [filterInput, setFilterInput] = useState({ nome: '', email: '', telefone: '', cidade: '' });
  const [appliedFilter, setAppliedFilter] = useState({ nome: '', email: '', telefone: '', cidade: '' });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clienteToEdit, setClienteToEdit] = useState<Cliente | null>(null);
  const [editNome, setEditNome] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTelefone, setEditTelefone] = useState('');
  const [editEndereco, setEditEndereco] = useState('');

  const fetchClientes = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error(error.message);
        return;
      }

      setClientes(data || []);
    } catch (err) {
      toast.error('Erro ao buscar clientes.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const formatShortId = (id: string, prefix: 'OS' | 'CLI') => {
    if (!id) return '';
    return `${prefix}-${id.slice(0, 4).toUpperCase()}`;
  };

  const filteredClientes = clientes.filter((cliente) => {
    if (appliedFilter.nome && !cliente.nome.toLowerCase().includes(appliedFilter.nome.toLowerCase())) {
      return false;
    }
    if (appliedFilter.email && !cliente.email.toLowerCase().includes(appliedFilter.email.toLowerCase())) {
      return false;
    }
    if (appliedFilter.telefone && !cliente.telefone.includes(appliedFilter.telefone)) {
      return false;
    }
    if (appliedFilter.cidade && !cliente.endereco.toLowerCase().includes(appliedFilter.cidade.toLowerCase())) {
      return false;
    }
    return true;
  });

  const totalItems = filteredClientes.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedItems = filteredClientes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const emptyRowsCount = itemsPerPage - paginatedItems.length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleApplyFilters = () => {
    setAppliedFilter(filterInput);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    const cleared = { nome: '', email: '', telefone: '', cidade: '' };
    setFilterInput(cleared);
    setAppliedFilter(cleared);
    setCurrentPage(1);
  };

  const handleCreateCliente = async (data: {
    nome: string;
    email: string;
    telefone: string;
    cep: string;
    logradouro: string;
    bairro: string;
    cidade: string;
    estado: string;
  }) => {
    try {
      const endereco = `${data.logradouro}, ${data.bairro} - ${data.cidade}/${data.estado}`;
      const { error } = await supabase
        .from('clientes')
        .insert([
          {
            nome: data.nome,
            email: data.email,
            telefone: data.telefone,
            endereco
          }
        ]);

      if (error) {
        toast.error(error.message);
        return;
      }

      setIsModalOpen(false);
      toast.success('Cliente cadastrado com sucesso!');
      fetchClientes();
    } catch (err) {
      toast.error('Erro ao cadastrar novo cliente.');
    }
  };

  const handleOpenDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (itemToDelete) {
      try {
        const { error } = await supabase
          .from('clientes')
          .delete()
          .eq('id', itemToDelete);

        if (error) {
          toast.error(error.message);
          return;
        }

        setClientes((prev) => prev.filter((item) => item.id !== itemToDelete));
        toast.success('Cliente excluído com sucesso!');
      } catch (err) {
        toast.error('Erro ao excluir cliente.');
      }
    }
    setIsDeleteDialogOpen(false);
    setItemToDelete(null);
  };

  const handleOpenEdit = (c: Cliente) => {
    setClienteToEdit(c);
    setEditNome(c.nome);
    setEditEmail(c.email);
    setEditTelefone(c.telefone);
    setEditEndereco(c.endereco);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteToEdit) return;

    try {
      const { error } = await supabase
        .from('clientes')
        .update({
          nome: editNome,
          email: editEmail,
          telefone: editTelefone,
          endereco: editEndereco
        })
        .eq('id', clienteToEdit.id);

      if (error) {
        toast.error(error.message);
        return;
      }

      setClientes((prev) =>
        prev.map((item) =>
          item.id === clienteToEdit.id
            ? {
                ...item,
                nome: editNome,
                email: editEmail,
                telefone: editTelefone,
                endereco: editEndereco
              }
            : item
        )
      );
      setIsEditModalOpen(false);
      setClienteToEdit(null);
      toast.success('Cliente atualizado com sucesso!');
    } catch (err) {
      toast.error('Erro ao atualizar cliente.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Clientes
        </h1>
        <p className="text-sm text-gray-555 dark:text-gray-400 mt-1">
          Gerencie os clientes cadastrados no sistema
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
            <span>Novo Cliente</span>
          </button>
        </div>

        {isFiltersOpen && (
          <div className="bg-gray-50 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 space-y-5 transform transition-all duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Nome
                </label>
                <input
                  type="text"
                  value={filterInput.nome}
                  onChange={(e) => setFilterInput({ ...filterInput, nome: e.target.value })}
                  placeholder="Nome do cliente"
                  className="bg-white dark:bg-zinc-955 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  E-mail
                </label>
                <input
                  type="text"
                  value={filterInput.email}
                  onChange={(e) => setFilterInput({ ...filterInput, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  className="bg-white dark:bg-zinc-955 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Telefone
                </label>
                <input
                  type="text"
                  value={filterInput.telefone}
                  onChange={(e) => setFilterInput({ ...filterInput, telefone: e.target.value })}
                  placeholder="Telefone"
                  className="bg-white dark:bg-zinc-955 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                  Cidade
                </label>
                <input
                  type="text"
                  value={filterInput.cidade}
                  onChange={(e) => setFilterInput({ ...filterInput, cidade: e.target.value })}
                  placeholder="Cidade"
                  className="bg-white dark:bg-zinc-955 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 text-sm font-semibold text-gray-505 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all duration-150"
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

      <div className="rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-gray-50 dark:bg-zinc-800/50 border-b border-gray-200 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Nome</th>
                <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Contato</th>
                <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Endereço</th>
                <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400">Data de Cadastro</th>
                <th className="px-6 py-3.5 font-semibold text-gray-500 dark:text-gray-400 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex justify-center items-center gap-2 text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin text-[#f05451]" />
                      <span>Carregando clientes...</span>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {paginatedItems.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors duration-150 border-b border-gray-200 dark:border-zinc-800">
                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                        <div>
                          <div className="text-gray-900 dark:text-white">{cliente.nome}</div>
                          <div className="text-xs text-gray-400 dark:text-gray-555">{formatShortId(cliente.id, 'CLI')}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-955 dark:text-zinc-200">{cliente.email}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-550">{cliente.telefone}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-550 dark:text-gray-400 max-w-[280px] truncate" title={cliente.endereco}>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">{cliente.endereco}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-555 dark:text-gray-400">{formatDate(cliente.created_at)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleOpenEdit(cliente)}
                            className="text-gray-550 hover:text-[#f05451] dark:text-gray-400 dark:hover:text-[#f05451] transition-colors"
                          >
                            <Pencil className="w-[18px] h-[18px]" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(cliente.id)}
                            className="text-gray-555 hover:text-red-650 dark:text-gray-400 dark:hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-[18px] h-[18px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                        Nenhum cliente encontrado.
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
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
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

      <NovoClienteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateCliente}
      />

      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsEditModalOpen(false)}
          />
          <div className="bg-white dark:bg-zinc-955 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Editar Cliente {clienteToEdit ? `(${formatShortId(clienteToEdit.id, 'CLI')})` : ''}
              </h2>
              <button 
                onClick={() => setIsEditModalOpen(false)} 
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-550 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col flex-1">
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-555 dark:text-gray-400 mb-1.5">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={editNome}
                    onChange={(e) => setEditNome(e.target.value)}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-555 dark:text-gray-400 mb-1.5">
                    E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-555 dark:text-gray-400 mb-1.5">
                    Telefone
                  </label>
                  <input
                    type="text"
                    required
                    value={editTelefone}
                    onChange={(e) => setEditTelefone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-555 dark:text-gray-400 mb-1.5">
                    Endereço Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={editEndereco}
                    onChange={(e) => setEditEndereco(e.target.value)}
                    className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
                  />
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
          <div className="bg-white dark:bg-zinc-955 rounded-2xl w-full max-w-md shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Confirmar Exclusão
              </h2>
              <button 
                onClick={() => setIsDeleteDialogOpen(false)} 
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-550 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm text-gray-550 dark:text-gray-400">
                Tem certeza que deseja excluir o cliente {itemToDelete ? formatShortId(itemToDelete, 'CLI') : ''}? Esta ação não poderá ser desfeita.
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
                className="px-4 py-2 text-sm font-semibold text-white bg-red-650 hover:bg-red-750 rounded-xl shadow-sm transition-all duration-200"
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
