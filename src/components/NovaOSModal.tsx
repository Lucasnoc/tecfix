import React, { useState, useEffect } from 'react';
import { Check, ChevronRight, X } from 'lucide-react';
import { supabase } from '../supabaseClient';

interface NovaOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { cliente_id: string; descricao: string; valor: number }) => void;
}

export default function NovaOSModal({ isOpen, onClose, onSubmit }: NovaOSModalProps) {
  if (!isOpen) return null;

  const [currentStep, setCurrentStep] = useState(1);
  const [clientesList, setClientesList] = useState<{ id: string; nome: string }[]>([]);
  const [selectedClienteId, setSelectedClienteId] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');

  useEffect(() => {
    supabase.from('clientes').select('id, nome').order('nome').then(({ data }) => {
      if (data) {
        setClientesList(data);
        if (data.length > 0) {
          setSelectedClienteId(data[0].id);
        }
      }
    });
  }, []);

  const handleNext = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handleFinalize = () => {
    onSubmit({
      cliente_id: selectedClienteId,
      descricao: descricao,
      valor: Number(valor) || 0
    });
    setCurrentStep(1);
    setSelectedClienteId(clientesList[0]?.id || '');
    setDescricao('');
    setValor('');
  };

  const handleClose = () => {
    setCurrentStep(1);
    onClose();
  };

  const selectedClienteNome = clientesList.find((c) => c.id === selectedClienteId)?.nome || '';

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Selecione o Cliente
              </label>
              <select
                value={selectedClienteId}
                onChange={(e) => setSelectedClienteId(e.target.value)}
                disabled={clientesList.length === 0}
                className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451] disabled:opacity-50"
              >
                {clientesList.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-zinc-900">
                    {c.nome}
                  </option>
                ))}
              </select>
              {clientesList.length === 0 && (
                <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md text-sm text-[#f05451] dark:text-red-400">
                  Você deve adicionar clientes primeiro! Feche este modal e vá até a aba Clientes.
                </div>
              )}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Descrição do Problema
              </label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o problema do aparelho..."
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
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                className="w-full px-4 py-2.5 bg-transparent border border-gray-300 dark:border-zinc-700 dark:bg-zinc-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#f05451]"
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4 bg-gray-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 text-sm">
            <div>
              <span className="block font-semibold text-gray-550 dark:text-gray-400">Cliente</span>
              <span className="text-gray-900 dark:text-white font-medium">{selectedClienteNome}</span>
            </div>
            <div>
              <span className="block font-semibold text-gray-550 dark:text-gray-400">Descrição</span>
              <p className="text-gray-900 dark:text-white font-medium break-words">{descricao || '-'}</p>
            </div>
            <div>
              <span className="block font-semibold text-gray-550 dark:text-gray-400">Valor</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0)}
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
        onClick={handleClose}
      />
      <div className="bg-white dark:bg-zinc-950 rounded-2xl w-full max-w-lg shadow-xl z-10 border border-gray-200 dark:border-zinc-800 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Nova Ordem de Serviço
          </h2>
          <button 
            onClick={handleClose} 
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-550 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between max-w-xs mx-auto mb-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-250 dark:bg-zinc-800 -translate-y-1/2 z-0" />
            <div
              className="absolute top-1/2 left-0 h-0.5 bg-[#f05451] -translate-y-1/2 z-0 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
            />
            {[1, 2, 3].map((step) => {
              const isCompleted = step < currentStep;
              const isActive = step === currentStep;
              return (
                <div
                  key={step}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold z-10 transition-all duration-300 ${
                    isCompleted || isActive
                      ? 'bg-[#f05451] text-white'
                      : 'bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step}
                </div>
              );
            })}
          </div>

          <div className="min-h-[180px]">
            {renderStepContent()}
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-zinc-900/50 border-t border-gray-200 dark:border-zinc-800">
          <div>
            {currentStep === 1 ? (
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all duration-150"
              >
                Cancelar
              </button>
            ) : (
              <button
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all duration-150"
              >
                Voltar
              </button>
            )}
          </div>
          <div>
            {currentStep < 3 ? (
              <button
                onClick={handleNext}
                disabled={currentStep === 1 && (clientesList.length === 0 || !selectedClienteId)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Próximo</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinalize}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#f05451] hover:bg-[#d94846] rounded-xl shadow-sm transition-all duration-200"
              >
                <span>Finalizar Cadastro</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
