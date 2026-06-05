/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, CashFlowSummary } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Play,
  RotateCcw
} from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  onToggleStatus: (id: string) => void;
  onNavigateToTab: (tab: 'all' | 'income' | 'expense') => void;
  onOpenAddModal: (type?: 'income' | 'expense') => void;
}

export default function Dashboard({ 
  transactions, 
  onToggleStatus, 
  onNavigateToTab, 
  onOpenAddModal 
}: DashboardProps) {
  // Config state
  const currentDateStr = '2026-06-05';
  const currentMonthYearStr = '2026-06'; // Junho 2026

  // Calculate stats
  const getSummary = (): CashFlowSummary => {
    let currentBalance = 0;
    let totalToReceive = 0; // Mês atual
    let totalToPay = 0; // Mês atual
    
    let paidIncomes = 0;
    let pendingIncomes = 0;
    let paidExpenses = 0;
    let pendingExpenses = 0;

    transactions.forEach(t => {
      const isCurrentMonth = t.dueDate.startsWith(currentMonthYearStr);
      
      if (t.type === 'income') {
        if (t.status === 'paid') {
          currentBalance += t.amount;
          if (isCurrentMonth) paidIncomes += t.amount;
        } else {
          if (isCurrentMonth) {
            totalToReceive += t.amount;
            pendingIncomes += t.amount;
          }
        }
      } else { // expense
        if (t.status === 'paid') {
          currentBalance -= t.amount;
          if (isCurrentMonth) paidExpenses += t.amount;
        } else {
          if (isCurrentMonth) {
            totalToPay += t.amount;
            pendingExpenses += t.amount;
          }
          // Note: Unpaid expenses from any time draw from projected or current status
        }
      }
    });

    return {
      currentBalance,
      totalToReceive,
      totalToPay,
      paidIncomes,
      pendingIncomes,
      paidExpenses,
      pendingExpenses
    };
  };

  const summary = getSummary();

  // Find overdue charges
  const overdueTransactions = transactions.filter(t => {
    return t.status === 'pending' && t.dueDate < currentDateStr;
  });

  // Find due today
  const dueTodayTransactions = transactions.filter(t => {
    return t.dueDate === currentDateStr;
  });

  // Format currency helpers
  const formatBRL = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  // Prepare custom chart data: Daily development inside the current month (June)
  // We'll create custom SVG elements to render a fluid, high-fidelity trend plot.
  const getDailyTrendData = () => {
    const dailyMap: { [day: number]: { income: number; expense: number } } = {};
    // Seed days 1 to 30 of June
    for (let d = 1; d <= 30; d++) {
      dailyMap[d] = { income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      if (t.dueDate.startsWith(currentMonthYearStr)) {
        const day = parseInt(t.dueDate.split('-')[2], 10);
        if (day >= 1 && day <= 30) {
          if (t.type === 'income') {
            dailyMap[day].income += t.amount;
          } else {
            dailyMap[day].expense += t.amount;
          }
        }
      }
    });

    // Compute cumulative values for line plotting
    let cumIncome = 0;
    let cumExpense = 0;
    return Object.keys(dailyMap).map(dayKey => {
      const day = parseInt(dayKey, 10);
      cumIncome += dailyMap[day].income;
      cumExpense += dailyMap[day].expense;
      return {
        day,
        income: cumIncome,
        expense: cumExpense
      };
    });
  };

  const trendData = getDailyTrendData();

  // Draw smooth SVG path logic
  const width = 500;
  const height = 180;
  const padding = 25;

  const maxVal = Math.max(
    ...trendData.map(d => Math.max(d.income, d.expense, 5000))
  ) * 1.15;

  const getPoints = (key: 'income' | 'expense') => {
    return trendData.map((d) => {
      const x = padding + ((d.day - 1) / 29) * (width - padding * 2);
      const y = height - padding - (d[key] / maxVal) * (height - padding * 2);
      return { x, y, day: d.day, val: d[key] };
    });
  };

  const incomePoints = getPoints('income');
  const expensePoints = getPoints('expense');

  const createSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const incomePath = createSmoothPath(incomePoints);
  const expensePath = createSmoothPath(expensePoints);

  const incomeAreaPath = incomePoints.length > 0 
    ? `${incomePath} L ${incomePoints[incomePoints.length - 1].x} ${height - padding} L ${incomePoints[0].x} ${height - padding} Z` 
    : '';

  const expenseAreaPath = expensePoints.length > 0 
    ? `${expensePath} L ${expensePoints[expensePoints.length - 1].x} ${height - padding} L ${expensePoints[0].x} ${height - padding} Z` 
    : '';

  // Expense by category percentage list
  const getCategoryStat = () => {
    const catMap: { [cat: string]: number } = {};
    let totalJuneExpense = 0;

    transactions.forEach(t => {
      if (t.type === 'expense' && t.dueDate.startsWith(currentMonthYearStr)) {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
        totalJuneExpense += t.amount;
      }
    });

    return Object.keys(catMap).map(cat => ({
      name: cat,
      value: catMap[cat],
      percentage: totalJuneExpense > 0 ? (catMap[cat] / totalJuneExpense) * 100 : 0
    })).sort((a, b) => b.value - a.value);
  };

  const categoryStats = getCategoryStat();

  // Active Tooltip on chart hover state
  const [activePointIdx, setActivePointIdx] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      {/* Upper Alerts Banner */}
      {overdueTransactions.length > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse" id="alert-banner">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500 text-white rounded-lg mt-0.5 shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="font-semibold text-red-900 text-sm md:text-base">
                Atenção: Você possui {overdueTransactions.length} {overdueTransactions.length === 1 ? 'conta atrasada' : 'contas atrasadas'}!
              </h4>
              <p className="text-red-700 text-xs md:text-sm mt-0.5">
                O total vencido acumulado que requer sua atenção imediata é de <strong className="font-bold">{formatBRL(overdueTransactions.reduce((acc, current) => acc + current.amount, 0))}</strong>.
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={() => onNavigateToTab('expense')}
            className="self-start md:self-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            id="view-overdue-btn"
          >
            Regularizar Contas <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stats Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Saldo */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden" id="card-balance">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-50/50 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium text-sm">Saldo Conciliado Geral</span>
            <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${summary.currentBalance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
              {formatBRL(summary.currentBalance)}
            </h3>
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1 leading-relaxed">
              Consolidação de todas as contas pagas e recebidas desde o início.
            </p>
          </div>
        </div>

        {/* Card 2: Receitas Pendentes */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden" id="card-incomes">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-50/50 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-slate-500 font-medium text-sm">A Receber (Junho)</span>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider mt-0.5">Previsão Entradas</span>
            </div>
            <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              {formatBRL(summary.totalToReceive)}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-slate-50 text-[11px]">
              <div>
                <span className="text-slate-400 block">Recebido (Pago)</span>
                <span className="font-semibold text-emerald-600">{formatBRL(summary.paidIncomes)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Pendente (Estimado)</span>
                <span className="font-semibold text-amber-500">{formatBRL(summary.pendingIncomes)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Despesas Pendentes */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden" id="card-expenses">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-rose-50/50 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-slate-500 font-medium text-sm">A Pagar (Junho)</span>
              <span className="text-[10px] text-rose-600 font-semibold uppercase tracking-wider mt-0.5">Previsão Saídas</span>
            </div>
            <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              {formatBRL(summary.totalToPay)}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-slate-50 text-[11px]">
              <div>
                <span className="text-slate-400 block">Pago</span>
                <span className="font-semibold text-slate-700">{formatBRL(summary.paidExpenses)}</span>
              </div>
              <div>
                <span className="text-slate-400 block">A Pagar (Aberto)</span>
                <span className="font-semibold text-rose-500">{formatBRL(summary.pendingExpenses)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cash Flow Line Plot Area */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm lg:col-span-7 flex flex-col justify-between" id="cashflow-chart-container">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Fluxo de Caixa Junho 2026</span>
                <h3 className="text-lg font-bold text-slate-800">Evolução do Faturamento e Gastos</h3>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="inline-block w-3 h-3 rounded-full bg-emerald-500" /> Receitas
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="inline-block w-3 h-3 rounded-full bg-rose-500" /> Despesas
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Acompanhamento de saldo acumulado projetado com base em datas de vencimento de Junho. Passe o mouse nos canais para inspecionar valores acumulados.
            </p>
          </div>

          {/* Interactive SVG Chart representation */}
          <div className="relative w-full overflow-hidden mt-2">
            <svg 
              viewBox={`0 0 ${width} ${height}`} 
              className="w-full h-auto select-none overflow-visible"
              onMouseLeave={() => setActivePointIdx(null)}
            >
              {/* Gradients */}
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                </linearGradient>
                <pattern id="grid" width="50" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 50 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                </pattern>
              </defs>

              {/* Grid backdrop */}
              <rect width={width - padding * 2} height={height - padding * 2} x={padding} y={padding} fill="url(#grid)" />

              {/* Zero line threshold */}
              <line 
                x1={padding} 
                y1={height - padding} 
                x2={width - padding} 
                y2={height - padding} 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
              />

              {/* Render Areas */}
              {incomeAreaPath && <path d={incomeAreaPath} fill="url(#incomeGrad)" />}
              {expenseAreaPath && <path d={expenseAreaPath} fill="url(#expenseGrad)" />}

              {/* Render Lines */}
              {incomePath && (
                <path 
                  d={incomePath} 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                />
              )}
              {expensePath && (
                <path 
                  d={expensePath} 
                  fill="none" 
                  stroke="#f43f5e" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                />
              )}

              {/* Vertical Guide/Hover Line */}
              {activePointIdx !== null && (
                <line
                  x1={incomePoints[activePointIdx].x}
                  y1={padding}
                  x2={incomePoints[activePointIdx].x}
                  y2={height - padding}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {/* Circle Nodes on hover */}
              {trendData.map((d, idx) => {
                const showPoints = activePointIdx === idx || (idx > 0 && idx % 7 === 0) || idx === 29;
                if (!showPoints) return null;

                const ptInc = incomePoints[idx];
                const ptExp = expensePoints[idx];

                return (
                  <g key={idx}>
                    {/* Income Point Node */}
                    <circle 
                      cx={ptInc.x} 
                      cy={ptInc.y} 
                      r={activePointIdx === idx ? 5 : 3.5} 
                      fill="#10b981" 
                      stroke="#ffffff" 
                      strokeWidth="1.5" 
                      className="cursor-pointer transition-all duration-150"
                    />
                    {/* Expense Point Node */}
                    <circle 
                      cx={ptExp.x} 
                      cy={ptExp.y} 
                      r={activePointIdx === idx ? 5 : 3.5} 
                      fill="#f43f5e" 
                      stroke="#ffffff" 
                      strokeWidth="1.5" 
                      className="cursor-pointer transition-all duration-150"
                    />
                  </g>
                );
              })}

              {/* Dynamic Interactive Hover Slices */}
              {trendData.map((d, idx) => {
                const x = padding + ((d.day - 1) / 29) * (width - padding * 2);
                const sliceWidth = (width - padding * 2) / 30;
                return (
                  <rect
                    key={idx}
                    x={x - sliceWidth / 2}
                    y={padding}
                    width={sliceWidth}
                    height={height - padding * 2}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActivePointIdx(idx)}
                  />
                );
              })}

              {/* Axes labels */}
              <text x={padding} y={height - 5} fill="#94a3b8" fontSize="10" fontWeight="600">Dia 1</text>
              <text x={width / 2} y={height - 5} fill="#475569" fontSize="10" textAnchor="middle" fontWeight="500">Junho (Previsão de Fluxo)</text>
              <text x={width - padding} y={height - 5} fill="#94a3b8" fontSize="10" textAnchor="end" fontWeight="600">Dia 30</text>
            </svg>

            {/* Custom Tooltip Container */}
            <div className="bg-slate-900 text-white rounded-xl p-3 text-xs flex justify-between items-center mt-3 shadow-md gap-4">
              <div>
                <p className="text-slate-400 text-[10px] font-semibold uppercase">
                  {activePointIdx !== null ? `Dia ${trendData[activePointIdx].day} de Junho de 2026` : 'Mover o cursor sobre o gráfico para ver estatísticas diárias'}
                </p>
                <div className="flex items-center gap-4 mt-1 font-medium select-none">
                  <span className="flex items-center gap-1 text-emerald-400">
                    Soma Receber: <strong className="font-mono text-white text-xs">{formatBRL(activePointIdx !== null ? trendData[activePointIdx].income : summary.totalToReceive)}</strong>
                  </span>
                  <span className="flex items-center gap-1 text-rose-400">
                    Soma Pagar: <strong className="font-mono text-white text-xs">{formatBRL(activePointIdx !== null ? trendData[activePointIdx].expense : summary.totalToPay)}</strong>
                  </span>
                </div>
              </div>
              <p className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded border border-slate-700">
                Máx Eixo: {formatBRL(maxVal)}
              </p>
            </div>
          </div>
        </div>

        {/* Expenses by Category Breakdown Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm lg:col-span-5 flex flex-col justify-between" id="expenses-overview-container">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Distribuição de Gastos de Junho</span>
            <h3 className="text-lg font-bold text-slate-800">Despesas por Categoria</h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-1">
              Divisão proporcional dos centros de custos e obrigações a pagar lançadas no mês ativo.
            </p>
          </div>

          <div className="my-4 space-y-3 max-h-[190px] overflow-y-auto no-scrollbar pt-1">
            {categoryStats.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                Nenhuma despesa lançada para o mês de Junho/2026.
              </div>
            ) : (
              categoryStats.map((stat, i) => {
                // Generate friendly colors dynamically based on index
                const barColors = [
                  'bg-rose-500', 'bg-amber-500', 'bg-violet-500', 'bg-blue-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-indigo-500'
                ];
                const colorClass = barColors[i % barColors.length];

                return (
                  <div key={stat.name} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-slate-700 truncate max-w-[180px]">{stat.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-900 font-semibold">{formatBRL(stat.value)}</span>
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.2 rounded">
                          {stat.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${colorClass} rounded-full`} 
                        style={{ width: `${stat.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex gap-2">
            <button
              onClick={() => onOpenAddModal('income')}
              className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowDownRight className="h-4 w-4" /> Nova Receita
            </button>
            <button
              onClick={() => onOpenAddModal('expense')}
              className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowUpRight className="h-4 w-4" /> Nova Despesa
            </button>
          </div>
        </div>
      </div>

      {/* Alertas de Vencimento de Contas e Ações Rápidas */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm" id="alerts-today-panel">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" /> Agenda de Vencimentos: 05 de Junho de 2026 (Hoje)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Verifique obrigações financeiras agendadas para a data de hoje. Altere o status diretamente com um clique.
            </p>
          </div>
          <button 
            onClick={() => onNavigateToTab('all')}
            className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
          >
            VerTodas as Obrigações do Mês <ArrowUpRight className="h-4.5 w-4.5" />
          </button>
        </div>

        {dueTodayTransactions.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-xs text-semibold">
            Nenhuma conta a pagar ou receber agendada para hoje ({currentDateStr}).
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dueTodayTransactions.map((t) => (
              <div 
                key={t.id} 
                className={`p-3.5 rounded-xl border flex items-center justify-between transition-all hover:bg-slate-50/50 ${
                  t.status === 'paid' 
                    ? 'bg-slate-50/30 border-slate-100' 
                    : t.type === 'income' 
                    ? 'bg-emerald-50/20 border-emerald-100' 
                    : 'bg-rose-50/20 border-rose-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 ${
                    t.status === 'paid' 
                      ? 'bg-slate-100 text-slate-500' 
                      : t.type === 'income' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-rose-100 text-rose-700'
                  }`}>
                    {t.type === 'income' ? <ArrowDownRight className="h-4.5 w-4.5" /> : <ArrowUpRight className="h-4.5 w-4.5" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-800 text-xs sm:text-sm truncate">{t.description}</h4>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1 rounded truncate">
                        {t.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold font-mono">
                        {formatBRL(t.amount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4 shrink-0">
                  {t.status === 'paid' ? (
                    <button
                      onClick={() => onToggleStatus(t.id)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                      title="Marcar como pendente"
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-500" /> Reabrir
                    </button>
                  ) : (
                    <button
                      onClick={() => onToggleStatus(t.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                        t.type === 'income' 
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                          : 'bg-rose-600 hover:bg-rose-700 text-white'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> {t.type === 'income' ? 'Receber' : 'Pagar'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
