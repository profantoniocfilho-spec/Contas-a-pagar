/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Transaction, 
  TransactionType, 
  TransactionStatus, 
  ALL_CATEGORIES, 
  Filters,
  FilterStatus 
} from '../types';
import { 
  Search, 
  Filter, 
  Calendar, 
  Check, 
  X, 
  Edit, 
  Trash2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock, 
  CalendarCheck,
  Info
} from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onToggleStatus: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  onOpenAddModal: (type: TransactionType) => void;
  currentTypeTab: TransactionType;
  onChangeTypeTab: (type: TransactionType) => void;
}

export default function TransactionList({
  transactions,
  onToggleStatus,
  onEdit,
  onDelete,
  onOpenAddModal,
  currentTypeTab,
  onChangeTypeTab
}: TransactionListProps) {
  // Configured date setup
  const currentDateStr = '2026-06-05';
  
  // Local states for filters
  const [filters, setFilters] = useState<Filters>({
    status: 'all',
    category: 'all',
    search: '',
    month: '2026-06' // Default to June 2026
  });

  // Unique list of months from transaction database for dropdown select
  const availableMonths = Array.from(
    new Set(transactions.map((t) => t.dueDate.substring(0, 7)))
  ).sort((a, b) => b.localeCompare(a)); // sort descending

  // Format currency helpers
  const formatBRL = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const getStatusLabelTextAndStyle = (t: Transaction) => {
    const isOverdue = t.status === 'pending' && t.dueDate < currentDateStr;
    if (t.status === 'paid') {
      return {
        text: t.type === 'income' ? 'Recebido' : 'Pago',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-100'
      };
    } else if (isOverdue) {
      return {
        text: 'Atrasado',
        classes: 'bg-rose-50 text-rose-700 border-rose-100 animate-pulse'
      };
    } else {
      return {
        text: 'Pendente',
        classes: 'bg-amber-50 text-amber-700 border-amber-100'
      };
    }
  };

  // Filter the transactions depending on active tab & user filters
  const filteredTransactions = transactions.filter((t) => {
    // 1. Filter by Current Tab (income vs expense)
    if (t.type !== currentTypeTab) return false;

    // 2. Filter by search description
    if (
      filters.search &&
      !t.description.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }

    // 3. Filter by month selection
    if (filters.month && !t.dueDate.startsWith(filters.month)) {
      return false;
    }

    // 4. Filter by Category
    if (filters.category !== 'all' && t.category !== filters.category) {
      return false;
    }

    // 5. Filter by Status
    if (filters.status !== 'all') {
      const isOverdue = t.status === 'pending' && t.dueDate < currentDateStr;
      if (filters.status === 'paid' && t.status !== 'paid') return false;
      if (filters.status === 'pending' && (t.status !== 'pending' || isOverdue)) return false;
      if (filters.status === 'overdue' && !isOverdue) return false;
    }

    return true;
  });

  // Calculate Aggregates for CURRENT VIEWED/FILTERED dataset
  const filteredTotal = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
  const filteredPaid = filteredTransactions
    .filter((t) => t.status === 'paid')
    .reduce((acc, t) => acc + t.amount, 0);
  const filteredPending = filteredTransactions
    .filter((t) => t.status === 'pending')
    .reduce((acc, t) => acc + t.amount, 0);

  const handleResetFilters = () => {
    setFilters({
      status: 'all',
      category: 'all',
      search: '',
      month: '2026-06'
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Account Category Switcher & Add CTA Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm" id="tab-switcher-banner">
        <div className="flex p-1 bg-slate-100 rounded-xl max-w-sm w-full">
          <button
            onClick={() => onChangeTypeTab('income')}
            className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              currentTypeTab === 'income'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ArrowDownLeft className={`h-4 w-4 ${currentTypeTab === 'income' ? 'text-emerald-600' : ''}`} />
            Contas a Receber
          </button>
          <button
            onClick={() => onChangeTypeTab('expense')}
            className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              currentTypeTab === 'expense'
                ? 'bg-white text-rose-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ArrowUpRight className={`h-4 w-4 ${currentTypeTab === 'expense' ? 'text-rose-600' : ''}`} />
            Contas a Pagar
          </button>
        </div>

        <button
          onClick={() => onOpenAddModal(currentTypeTab)}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-md flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto cursor-pointer ${
            currentTypeTab === 'income'
              ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-100'
              : 'bg-rose-600 hover:bg-rose-700 hover:shadow-rose-100'
          }`}
          id="btn-add-lançamento"
        >
          {currentTypeTab === 'income' ? 'Cadastrar Receita' : 'Cadastrar Despesa'}
        </button>
      </div>

      {/* 2. Advanced Interactive Filter Panel */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4" id="accounting-filter-panel">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
          <Filter className="h-4.5 w-4.5 text-indigo-500" />
          <h4 className="font-bold text-slate-800 text-sm">Filtros Inteligentes e Pesquisa</h4>
          <span className="text-[10px] text-slate-400 font-medium font-mono ml-auto">Fidelidade LocalStorage</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Query text field */}
          <div className="space-y-1">
            <label htmlFor="filter-search" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pesquisa Textual</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </div>
              <input
                id="filter-search"
                type="text"
                placeholder="Ex: Aluguel, AWS, Consultoria..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 text-xs text-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>

          {/* Month pick list */}
          <div className="space-y-1">
            <label htmlFor="filter-month" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mês Referência</label>
            <select
              id="filter-month"
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 text-xs text-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
            >
              <option value="">Todos os meses</option>
              {availableMonths.map((m) => {
                const [year, month] = m.split('-');
                const monthLabels: { [key: string]: string } = {
                  '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril',
                  '05': 'Maio', '06': 'Junho', '07': 'Julho', '08': 'Agosto',
                  '09': 'Setembro', '10': 'Outubro', '11': 'Novembro', '12': 'Dezembro'
                };
                return (
                  <option key={m} value={m}>
                    {monthLabels[month] || month} de {year}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1">
            <label htmlFor="filter-category" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Setor / Categoria</label>
            <select
              id="filter-category"
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 text-xs text-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="all">Todas as categorias</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status buttons or list */}
          <div className="space-y-1">
            <label htmlFor="filter-status" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Estado de Pagamento</label>
            <select
              id="filter-status"
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50 text-xs text-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as FilterStatus })}
            >
              <option value="all">Todos os status</option>
              <option value="paid">{currentTypeTab === 'income' ? 'Recebido' : 'Pago'}</option>
              <option value="pending">Pendente (No Prazo)</option>
              <option value="overdue">Atrasado / Vencido</option>
            </select>
          </div>
        </div>

        {/* Clear filters row */}
        {(filters.search || filters.category !== 'all' || filters.status !== 'all' || filters.month !== '2026-06') && (
          <div className="flex justify-end pt-1">
            <button
              onClick={handleResetFilters}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
            >
              Limpar Filtros Cruzados <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Filter Metrics Sub-Dashboard (Gives exact sum of queried dataset) */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-600" id="query-summary-ribbon">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Info className="h-4 w-4 text-indigo-400 shrink-0" />
          <span>Balanço da seleção atual: <strong className="text-slate-800 font-semibold font-mono">{filteredTransactions.length} lançamentos</strong></span>
        </div>
        <div className="flex items-center gap-5 flex-wrap font-mono">
          <span>Total: <strong className="text-slate-900 font-bold">{formatBRL(filteredTotal)}</strong></span>
          <span className="text-emerald-700">Consolidado: <strong className="font-bold">{formatBRL(filteredPaid)}</strong></span>
          <span className="text-amber-600">Pendente: <strong className="font-bold">{formatBRL(filteredPending)}</strong></span>
        </div>
      </div>

      {/* 4. Core Ledger Grid (Responsive Desktop-Table vs Mobile-Cards) */}
      {filteredTransactions.length === 0 ? (
        <div className="bg-white border border-slate-150 rounded-2xl p-12 text-center shadow-sm" id="empty-state">
          <div className="inline-flex p-3 bg-slate-50 text-slate-400 rounded-full mb-3">
            <CalendarCheck className="h-8 w-8" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm md:text-base">Nenhum lançamento localizado</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
            Não encontramos contas que correspondam às configurações de filtros ativas. Tente redefinir o mês ou a busca textual.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-slate-100 text-indigo-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Redefinir Filtros
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Spreadsheet view (Visible on sm/md and larger devices) */}
          <div className="hidden md:block bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden" id="desktop-table-container">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Descrição de Conta</th>
                  <th className="py-3 px-4">Categoria / Setor</th>
                  <th className="py-3 px-4 text-right">Valor Líquido</th>
                  <th className="py-3 px-4 text-center">Painel de Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTransactions.map((t) => {
                  const statusInfo = getStatusLabelTextAndStyle(t);
                  
                  return (
                    <tr 
                      key={t.id} 
                      className={`hover:bg-slate-50/50 transition-all ${
                        t.status === 'paid' ? 'opacity-80' : ''
                      }`}
                    >
                      {/* Column A: Status Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold border ${statusInfo.classes}`}>
                          {statusInfo.text}
                        </span>
                      </td>

                      {/* Column B: Date */}
                      <td className="py-3.5 px-4 font-mono text-slate-600 font-medium">
                        {t.dueDate.split('-').reverse().join('/')}
                      </td>

                      {/* Column C: Description & Notes tooltip click */}
                      <td className="py-3.5 px-4 min-w-[150px]">
                        <div>
                          <p className="font-semibold text-slate-800 line-clamp-1">{t.description}</p>
                          {t.notes && (
                            <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 italic">
                              {t.notes}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Column D: Category */}
                      <td className="py-3.5 px-4">
                        <span className="bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded text-[10px]">
                          {t.category}
                        </span>
                      </td>

                      {/* Column E: Currency amount */}
                      <td className={`py-3.5 px-4 text-right font-mono font-bold text-sm ${t.type === 'income' ? 'text-emerald-700' : 'text-slate-900'}`}>
                        {formatBRL(t.amount)}
                      </td>

                      {/* Column F: Edit and quick action logs */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Settle / Unsettle toggle buttons */}
                          {t.status === 'paid' ? (
                            <button
                              onClick={() => onToggleStatus(t.id)}
                              className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[10px] font-semibold flex items-center gap-0.5 transition-colors cursor-pointer"
                              title="Marcar como Aberto"
                            >
                              <Clock className="h-3 w-3" /> Reabrir
                            </button>
                          ) : (
                            <button
                              onClick={() => onToggleStatus(t.id)}
                              className={`p-1 px-1.5 rounded-md text-[10px] font-semibold text-white flex items-center gap-0.5 transition-colors shadow-xs cursor-pointer ${
                                t.type === 'income' 
                                  ? 'bg-emerald-600 hover:bg-emerald-700' 
                                  : 'bg-rose-600 hover:bg-rose-700'
                              }`}
                              title={t.type === 'income' ? 'Marcar como Recebido' : 'Marcar como Pago'}
                            >
                              <Check className="h-3 w-3" /> Quitar
                            </button>
                          )}

                          {/* Edit icon */}
                          <button
                            onClick={() => onEdit(t)}
                            className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-md transition-colors cursor-pointer"
                            title="Editar lançamento"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete icon */}
                          <button
                            onClick={() => onDelete(t.id)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                            title="Excluir lançamento"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile adaptive vertical lists (Visible on small screen sizes/mobiles) */}
          <div className="block md:hidden space-y-4" id="mobile-cards-holder">
            {filteredTransactions.map((t) => {
              const statusInfo = getStatusLabelTextAndStyle(t);
              return (
                <div 
                  key={t.id} 
                  className={`bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3 relative overflow-hidden transition-all hover:border-indigo-100 ${
                    t.status === 'paid' ? 'opacity-85' : ''
                  }`}
                >
                  {/* Card upper: Date & Status Badge */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {t.dueDate.split('-').reverse().join('/')}
                    </span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.classes}`}>
                      {statusInfo.text}
                    </span>
                  </div>

                  {/* Card mid: Title description info */}
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm line-clamp-2">{t.description}</h5>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="bg-slate-100 text-slate-600 font-semibold text-[10px] px-2 py-0.5 rounded">
                        {t.category}
                      </span>
                      <strong className={`font-mono text-sm leading-none ml-auto ${t.type === 'income' ? 'text-emerald-700' : 'text-slate-900'}`}>
                        {formatBRL(t.amount)}
                      </strong>
                    </div>
                    {t.notes && (
                      <p className="text-[11px] text-slate-400 mt-2 bg-slate-50 p-2 rounded-lg italic text-xs leading-relaxed">
                        {t.notes}
                      </p>
                    )}
                  </div>

                  {/* Card lower: Custom quick tap actions */}
                  <div className="pt-3 border-t border-slate-50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEdit(t)}
                        className="p-2 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                        title="Editar lançamento"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(t.id)}
                        className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                        title="Excluir lançamento"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {t.status === 'paid' ? (
                      <button
                        onClick={() => onToggleStatus(t.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-slate-500" /> Reabrir
                      </button>
                    ) : (
                      <button
                        onClick={() => onToggleStatus(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1 transition-colors cursor-pointer ${
                          t.type === 'income' 
                            ? 'bg-emerald-600 hover:bg-emerald-700' 
                            : 'bg-rose-600 hover:bg-rose-700'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" /> Quitar Conta
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
