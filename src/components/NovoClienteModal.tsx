import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { formatPhone } from '../utils/phoneFormatter';
import { formatOnlyLetters } from '../utils/formatters';

interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

interface NovoClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    nome: string;
    email: string;
    telefone: string;
    cep: string;
    logradouro: string;
    bairro: string;
    cidade: string;
    estado: string;
  }) => void;
}

export default function NovoClienteModal({ isOpen, onClose, onSubmit }: NovoClienteModalProps) {
  if (!isOpen) return null;

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  const fetchAddress = async (cepVal: string) => {
    const cleanedCep = cepVal.replace(/\D/g, '');
    if (cleanedCep.length !== 8) return;

    setIsFetchingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
      const data: ViaCEPResponse = await response.json();
      if (data.erro) {
        setLogradouro('');
        setBairro('');
        setCidade('');
        setEstado('');
      } else {
        setLogradouro(data.logradouro || '');
        setBairro(data.bairro || '');
        setCidade(data.localidade || '');
        setEstado(data.uf || '');
      }
    } catch {
      setLogradouro('');
      setBairro('');
      setCidade('');
      setEstado('');
    } finally {
      setIsFetchingCep(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 5) {
      value = `${value.slice(0, 5)}-${value.slice(5, 8)}`;
    }
    setCep(value);
    if (value.replace(/\D/g, '').length === 8) {
      fetchAddress(value);
    }
  };

  const handleCepBlur = () => {
    fetchAddress(cep);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      nome,
      email,
      telefone,
      cep,
      logradouro,
      bairro,
      cidade,
      estado
    });
    setNome('');
    setEmail('');
    setTelefone('');
    setCep('');
    setLogradouro('');
    setBairro('');
    setCidade('');
    setEstado('');
  };

  const handleClose = () => {
    setNome('');
    setEmail('');
    setTelefone('');
    setCep('');
    setLogradouro('');
    setBairro('');
    setCidade('');
    setEstado('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
        onClick={handleClose}
      />
      <form 
        onSubmit={handleSave}
        className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Novo Cliente
          </h2>
          <button 
            type="button"
            onClick={handleClose} 
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 flex-1 overflow-y-auto max-h-[70vh]">
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Nome Completo
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(formatOnlyLetters(e.target.value))}
              placeholder="Ex: João Silva"
              className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@exemplo.com"
                className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Telefone
              </label>
              <input
                type="text"
                required
                value={telefone}
                onChange={(e) => setTelefone(formatPhone(e.target.value))}
                maxLength={15}
                placeholder="(00) 00000-0000"
                className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 relative">
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                CEP
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={cep}
                  onChange={handleCepChange}
                  onBlur={handleCepBlur}
                  maxLength={9}
                  placeholder="00000-000"
                  className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none pr-10 transition-all"
                />
                {isFetchingCep && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[#f05451]" />
                )}
              </div>
            </div>
            <div className="col-span-1">
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                UF
              </label>
              <input
                type="text"
                required
                value={estado}
                onChange={(e) => setEstado(formatOnlyLetters(e.target.value).toUpperCase().slice(0, 2))}
                placeholder="UF"
                className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Cidade
              </label>
              <input
                type="text"
                required
                value={cidade}
                onChange={(e) => setCidade(formatOnlyLetters(e.target.value))}
                placeholder="Cidade"
                className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Bairro
              </label>
              <input
                type="text"
                required
                value={bairro}
                onChange={(e) => setBairro(formatOnlyLetters(e.target.value))}
                placeholder="Bairro"
                className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Logradouro
            </label>
            <input
              type="text"
              required
              value={logradouro}
              onChange={(e) => setLogradouro(e.target.value)}
              placeholder="Rua, Av, etc."
              className="bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white focus:ring-[#f05451] focus:border-[#f05451] rounded-lg px-3 py-2 w-full outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all duration-150"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
          >
            Salvar Cliente
          </button>
        </div>
      </form>
    </div>
  );
}
