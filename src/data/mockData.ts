/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction } from '../types';

const STORAGE_KEY = 'cash_flow_control_transactions';

const INITIAL_TRANSACTIONS: Transaction[] = [
  // Receitas (Receber)
  {
    id: 't-1',
    description: 'Venda Consultoria - Empresa Alfa',
    amount: 15400.00,
    type: 'income',
    dueDate: '2026-06-10',
    category: 'Prestação de Serviços',
    status: 'pending',
    notes: 'Parcela 1 de 2 do projeto de infraestrutura tecnológica.'
  },
  {
    id: 't-2',
    description: 'Faturamento Mensal - Cliente Beta',
    amount: 8500.00,
    type: 'income',
    dueDate: '2026-06-05',
    category: 'Vendas / Clientes',
    status: 'paid',
    notes: 'Pago via PIX corporativo.'
  },
  {
    id: 't-3',
    description: 'Aporte de Capital - Investidor Anjo',
    amount: 25000.00,
    type: 'income',
    dueDate: '2026-05-15',
    category: 'Investimentos',
    status: 'paid',
    notes: 'Rodada pré-seed.'
  },
  {
    id: 't-4',
    description: 'Licenciamento de Software SaaS',
    amount: 4200.00,
    type: 'income',
    dueDate: '2026-06-25',
    category: 'Vendas / Clientes',
    status: 'pending'
  },
  {
    id: 't-5',
    description: 'Consultoria Avulsa de Cybersecurity',
    amount: 3200.00,
    type: 'income',
    dueDate: '2026-06-02',
    category: 'Prestação de Serviços',
    status: 'paid'
  },
  
  // Despesas (Pagar)
  {
    id: 't-6',
    description: 'Aluguel Escritório Central',
    amount: 5200.00,
    type: 'expense',
    dueDate: '2026-06-05',
    category: 'Aluguel / Condomínio',
    status: 'paid',
    notes: 'Imobiliária Sul. Pago por boleto bancário.'
  },
  {
    id: 't-7',
    description: 'Servidores em Nuvem AWS',
    amount: 1850.40,
    type: 'expense',
    dueDate: '2026-06-01',
    category: 'Serviços de Terceiros (SaaS)',
    status: 'pending', // Atrasado em Junho (Venceu em 01/06, hoje é 05/06!)
    notes: 'Débito automático no cartão corporativo (falhou/pendente).'
  },
  {
    id: 't-8',
    description: 'Anúncios de Aquisição (Google & Meta)',
    amount: 4500.00,
    type: 'expense',
    dueDate: '2026-06-15',
    category: 'Marketing / Publicidade',
    status: 'pending',
    notes: 'Campanha de lançamento da nova API.'
  },
  {
    id: 't-9',
    description: 'Compra de Notebooks (Devs)',
    amount: 12400.00,
    type: 'expense',
    dueDate: '2026-05-20',
    category: 'Fornecedores / Insumos',
    status: 'paid',
    notes: 'Compra de 2 MacBooks M3. Parcela única.'
  },
  {
    id: 't-10',
    description: 'Contador de Serviços Compartilhados',
    amount: 850.00,
    type: 'expense',
    dueDate: '2026-06-10',
    category: 'Serviços de Terceiros (SaaS)',
    status: 'pending'
  },
  {
    id: 't-11',
    description: 'Folha de Pagamento - Equipe Interna',
    amount: 16800.00,
    type: 'expense',
    dueDate: '2026-06-05',
    category: 'Salários / Encargos',
    status: 'paid',
    notes: 'Salários de Maio pagos no 5º dia útil.'
  },
  {
    id: 't-12',
    description: 'Energia Elétrica Copel',
    amount: 430.15,
    type: 'expense',
    dueDate: '2026-05-28',
    category: 'Utilidades (Água, Luz, Net)',
    status: 'paid'
  }
];

export function getTransactions(): Transaction[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TRANSACTIONS));
    return INITIAL_TRANSACTIONS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Error parsing storage data, resetting to mock', e);
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}
