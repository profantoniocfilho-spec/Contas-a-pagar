/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from './types';
import { getTransactions, saveTransactions } from './data/mockData';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import TransactionFormModal from './components/TransactionFormModal';

// Icons
import { 
  Wallet, 
  LayoutDashboard, 
  Receipt, 
  RefreshCw, 
  Trash, 
  Github, 
  Globe, 
  Moon, 
  Sun,
  Plus,
  HelpCircle,
  Clock
} from 'lucide-react';

export default function App() {
  // Global active tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger'>('dashboard');
  
  // Tab preset states
  const [currentTypeTab, setCurrentTypeTab] = useState<TransactionType>('income');
  
  // Database state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Modal controllers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPresetType, setModalPresetType] = useState<TransactionType>('income');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    const data = getTransactions();
    setTransactions(data);
  }, []);

  // Sync state helper
  const updateTransactionsStateAndDisk = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    saveTransactions(newTransactions);
  };

  // Add/Edit Save callback
  const handleSaveTransaction = (elem: Omit<Transaction, 'id'> & { id?: string }) => {
    if (elem.id) {
      // Editing existing transaction
      const modified = transactions.map((t) => {
        if (t.id === elem.id) {
          return { ...t, ...elem } as Transaction;
        }
        return t;
      });
      updateTransactionsStateAndDisk(modified);
    } else {
      // Create new transaction
      const newElem: Transaction = {
        ...elem,
        id: `t-${Date.now()}`
      } as Transaction;

      // Unshift to place on top list
      updateTransactionsStateAndDisk([newElem, ...transactions]);
    }
    setEditingTransaction(null);
  };

  // Quick toggle status: Paid <-> Pending
  const handleToggleStatus = (id: string) => {
    const modified = transactions.map((t) => {
      if (t.id === id) {
        const nextStatus = t.status === 'paid' ? 'pending' : 'paid';
        return { ...t, status: nextStatus };
      }
      return t;
    });
    updateTransactionsStateAndDisk(modified);
  };

  // Remove element from list
  const handleDeleteTransaction = (id: string) => {
    const confirmDelete = window.confirm('Deseja realmente excluir este lançamento financeiro?');
    if (!confirmDelete) return;

    const modified = transactions.filter((t) => t.id !== id);
    updateTransactionsStateAndDisk(modified);
  };

  // Prep editor context and launch modal
  const handleEditPrep = (t: Transaction) => {
    setEditingTransaction(t);
    setModalPresetType(t.type);
    setIsModalOpen(true);
  };

  // Reset database to initial standard mocks for testing
  const handleResetToMockDefaults = () => {
    const confirmReset = window.confirm('Restaurar dados originais de simulação? Suas alterações serão perdidas.');
    if (!confirmReset) return;

    localStorage.removeItem('cash_flow_control_transactions');
    const defaults = getTransactions();
    setTransactions(defaults);
    alert('Dados de simulação restaurados com sucesso.');
  };

  // Clean whole storage database
  const handleClearDatabase = () => {
    const confirmClear = window.confirm('Atenção: deseja limpar TODO o banco de lançamentos? Esta ação não pode ser desfeita.');
    if (!confirmClear) return;

    updateTransactionsStateAndDisk([]);
    alert('Todos os lançamentos foram limpos. O sistema está pronto para uso em branco!');
  };

  // Helper trigger to load modal from external view
  const handleOpenAddModal = (type: TransactionType = 'income') => {
    setEditingTransaction(null);
    setModalPresetType(type);
    setIsModalOpen(true);
  };

  // Jumper shortcut to deep listings tab
  const handleNavigateToTypeTab = (tab: 'all' | 'income' | 'expense') => {
    setActiveTab('ledger');
    if (tab === 'income' || tab === 'expense') {
      setCurrentTypeTab(tab);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="app-root-container">
      
      {/* 1. Header/Navigation Bar */}
      <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 shrink-0 sticky top-0 z-40" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Brand Title */}
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 rounded-xl shadow-lg shadow-emerald-500/10">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-base md:text-lg tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                  Cash Flow Control
                </h1>
                <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase">
                  Gestor de Fluxo de Caixa
                </p>
              </div>
            </div>

            {/* Desktop Views Select Tab list */}
            <nav className="hidden sm:flex items-center gap-1 bg-slate-850 p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm shadow-black/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Painel Geral
              </button>
              <button
                onClick={() => setActiveTab('ledger')}
                className={`px-4 py-2 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'ledger'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm shadow-black/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Receipt className="h-4 w-4" />
                Contas a Pagar & Receber
              </button>
            </nav>

            {/* Admin/Setting Trays */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetToMockDefaults}
                className="p-2 bg-slate-800/80 hover:bg-slate-800 text-slate-350 hover:text-emerald-400 rounded-xl transition-all font-semibold text-xs flex items-center gap-1 border border-slate-750 cursor-pointer"
                title="Restaurar dados padrões de simulação (Junho 2026)"
                id="header-restore-btn"
              >
                <RefreshCw className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline text-[10px]">Restaurar Simulação</span>
              </button>
              
              <button
                onClick={handleClearDatabase}
                className="p-2 bg-slate-850 hover:bg-red-950/40 text-slate-400 hover:text-rose-400 rounded-xl transition-all border border-slate-800/80 cursor-pointer"
                title="Limpar todos os dados do banco"
                id="header-clear-btn"
              >
                <Trash className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Sticky Tab switcher selector (Visible on smaller screens only) */}
      <div className="sm:hidden bg-slate-900/95 backdrop-blur-md border-b border-slate-800 p-2 text-white sticky top-16 z-30 flex items-center justify-around text-xs font-bold" id="mobile-viewport-navbar">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg mr-1 transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-slate-800 text-emerald-400' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" /> Painel Geral
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg transition-all cursor-pointer ${
            activeTab === 'ledger' ? 'bg-slate-800 text-emerald-400' : 'text-slate-400'
          }`}
        >
          <Receipt className="h-4 w-4" /> Lançamentos
        </button>
      </div>

      {/* 2. Main Content viewport wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6" id="core-content-viewport">
        {activeTab === 'dashboard' ? (
          <Dashboard 
            transactions={transactions}
            onToggleStatus={handleToggleStatus}
            onNavigateToTab={handleNavigateToTypeTab}
            onOpenAddModal={handleOpenAddModal}
          />
        ) : (
          <TransactionList 
            transactions={transactions}
            onToggleStatus={handleToggleStatus}
            onEdit={handleEditPrep}
            onDelete={handleDeleteTransaction}
            onOpenAddModal={handleOpenAddModal}
            currentTypeTab={currentTypeTab}
            onChangeTypeTab={setCurrentTypeTab}
          />
        )}
      </main>

      {/* 3. Footer and Testing Context alerts */}
      <footer className="bg-white border-t border-slate-100 py-6" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sistema Web/Mobile Híbrido Responsivo • Modo Local Ativo</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-slate-350" />
            <span>Base temporal do simulador: <strong className="font-semibold text-slate-600 font-mono">05 de Junho de 2026</strong></span>
          </div>
          <div className="text-slate-400 text-center md:text-right">
            Cash Flow Control © 2026 • Projetado com foco em UX/UI Financeiro
          </div>
        </div>
      </footer>

      {/* 4. Overlay inputs Form Modal */}
      <TransactionFormModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        initialType={modalPresetType}
        editingTransaction={editingTransaction}
      />

    </div>
  );
}
