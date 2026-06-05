/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'income' | 'expense'; // income = receita (receber), expense = despesa (pagar)
export type TransactionStatus = 'paid' | 'pending'; // paid = pago/recebido, pending = pendente (atrasado se a data venceu)

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  dueDate: string; // YYYY-MM-DD
  category: string;
  status: TransactionStatus;
  notes?: string;
}

export interface CashFlowSummary {
  currentBalance: number;
  totalToReceive: number; // Mês
  totalToPay: number; // Mês
  paidIncomes: number;
  pendingIncomes: number;
  paidExpenses: number;
  pendingExpenses: number;
}

export type FilterStatus = 'all' | 'paid' | 'pending' | 'overdue';

export interface Filters {
  status: FilterStatus;
  category: string;
  search: string;
  month: string; // YYYY-MM
}

export const TRANSACTION_CATEGORIES = {
  income: [
    'Vendas / Clientes',
    'Salários / Pró-labore',
    'Investimentos',
    'Prestação de Serviços',
    'Outras Receitas'
  ],
  expense: [
    'Aluguel / Condomínio',
    'Fornecedores / Insumos',
    'Salários / Encargos',
    'Impostos / Taxas',
    'Marketing / Publicidade',
    'Serviços de Terceiros (SaaS)',
    'Logística / Transporte',
    'Utilidades (Água, Luz, Net)',
    'Outras Despesas'
  ]
};

export const ALL_CATEGORIES = [
  ...TRANSACTION_CATEGORIES.income,
  ...TRANSACTION_CATEGORIES.expense
];
