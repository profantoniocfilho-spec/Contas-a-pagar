/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, TransactionStatus, TRANSACTION_CATEGORIES } from '../types';
import { X, Calendar, DollarSign, Edit, Plus, FileText, Check } from 'lucide-react';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
}

export default function TransactionFormModal({
  isOpen,
  onClose,
  onSave,
  initialType = 'income',
  editingTransaction = null
}: TransactionFormModalProps) {
  // Local states
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [type, setType] = useState<TransactionType>(initialType);
  const [dueDate, setDueDate] = useState('2026-06-05');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<TransactionStatus>('pending');
  const [notes, setNotes] = useState('');

  // Form errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Use effects to populate when editing or open
  useEffect(() => {
    if (editingTransaction) {
      setDescription(editingTransaction.description);
      setAmount(String(editingTransaction.amount));
      setType(editingTransaction.type);
      setDueDate(editingTransaction.dueDate);
      setCategory(editingTransaction.category);
      setStatus(editingTransaction.status);
      setNotes(editingTransaction.notes || '');
    } else {
      resetForm();
      setType(initialType);
    }
    setErrors({});
  }, [editingTransaction, isOpen, initialType]);

  // Reset helper
  const resetForm = () => {
    setDescription('');
    setAmount('');
    setType(initialType);
    setDueDate('2026-06-05');
    setCategory('');
    setStatus('pending');
    setNotes('');
    setErrors({});
  };

  // Adjust default category when type flips
  useEffect(() => {
    if (!editingTransaction) {
      setCategory(TRANSACTION_CATEGORIES[type][0]);
    }
  }, [type, editingTransaction]);

  if (!isOpen) return null;

  // Validate fields
  const validate = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!description.trim()) {
      tempErrors.description = 'A descrição do lançamento é obrigatória.';
    }
    if (!amount || parseFloat(amount) <= 0 || isNaN(parseFloat(amount))) {
      tempErrors.amount = 'Insira um valor numérico válido e maior que zero.';
    }
    if (!dueDate) {
      tempErrors.dueDate = 'Selecione uma data de vencimento válida.';
    }
    if (!category) {
      tempErrors.category = 'Selecione uma categoria.';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingTransaction ? editingTransaction.id : undefined,
      description: description.trim(),
      amount: parseFloat(parseFloat(amount).toFixed(2)),
      type,
      dueDate,
      category,
      status,
      notes: notes.trim() || undefined
    });
    
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="modal-container">
      <div 
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-slate-100 animate-slide-up"
        id="modal-card"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
              {editingTransaction ? <Edit className="h-4.5 w-4.5" /> : <Plus className="h-4.5 w-4.5" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm md:text-base">
                {editingTransaction ? 'Editar Conta' : 'Nova Conta / Faturamento'}
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">Controle de Fluxo de Caixa</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
            aria-label="Dispensar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          
          {/* Form Switch Type: A Pagar vs A Receber */}
          {!editingTransaction && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Tipo de Movimentação</label>
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    type === 'income' 
                      ? 'bg-white text-emerald-800 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  A Receber (+ Entrada)
                </button>
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    type === 'expense' 
                      ? 'bg-white text-rose-800 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  A Pagar (- Saída)
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1">
            <label htmlFor="modal-description" className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Descrição / Título</label>
            <input
              id="modal-description"
              type="text"
              className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-800 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                errors.description ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-indigo-100'
              }`}
              placeholder="Ex: Assinatura Softwares SaaS, Parcela Clientes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <span className="text-[10px] text-red-500 font-semibold">{errors.description}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Amount */}
            <div className="space-y-1">
              <label htmlFor="modal-amount" className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Valor Monetário (R$)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <span className="text-xs font-mono">R$</span>
                </div>
                <input
                  id="modal-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-800 placeholder-slate-400 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                    errors.amount ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-indigo-100'
                  }`}
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              {errors.amount && <span className="text-[10px] text-red-500 font-semibold">{errors.amount}</span>}
            </div>

            {/* DueDate */}
            <div className="space-y-1">
              <label htmlFor="modal-due-date" className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Vencimento</label>
              <div className="relative">
                <input
                  id="modal-due-date"
                  type="date"
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 text-slate-800 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                    errors.dueDate ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-indigo-100'
                  }`}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              {errors.dueDate && <span className="text-[10px] text-red-500 font-semibold">{errors.dueDate}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-1">
              <label htmlFor="modal-category" className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Categoria</label>
              <select
                id="modal-category"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {TRANSACTION_CATEGORIES[type].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Checkbox Button UI */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Status Geral</label>
              <button
                type="button"
                onClick={() => setStatus(status === 'paid' ? 'pending' : 'paid')}
                className={`w-full py-2.5 px-3.5 border rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  status === 'paid'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50/70 text-amber-800'
                }`}
              >
                <span>{status === 'paid' ? (type === 'income' ? 'Recebido' : 'Pago') : 'Pendente / Aberto'}</span>
                {status === 'paid' ? (
                  <span className="p-0.5 bg-emerald-600 rounded-full text-white">
                    <Check className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="inline-block w-4 h-4 rounded-full border border-amber-400 bg-white" />
                )}
              </button>
            </div>
          </div>

          {/* Notes area */}
          <div className="space-y-1">
            <label htmlFor="modal-notes" className="text-xs font-semibold text-slate-500 block uppercase tracking-wider">Anotações / Observações <span className="text-slate-400">(Opcional)</span></label>
            <textarea
              id="modal-notes"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all min-h-[60px]"
              placeholder="Detalhes adicionais, formas de pagamento, link para faturas, etc..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow-md transition-all cursor-pointer ${
                type === 'income' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-100' 
                  : 'bg-rose-600 hover:bg-rose-700 hover:shadow-rose-100'
              }`}
            >
              {editingTransaction ? 'Salvar Alterações' : 'Criar Lançamento'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
