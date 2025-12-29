export type TransactionType = 'income' | 'expense' | 'investment';
export type RecurrencePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  is_fixed: boolean;
}

export interface Transaction {
  id: string;
  category_id: string | null;
  amount: number;
  description: string;
  date: string;
  type: TransactionType;
  is_recurring: boolean;
  recurrence_period: RecurrencePeriod | null;
  created_at: string;
}

export interface Budget {
  id: string;
  category_id: string;
  month: string;
  limit_amount: number;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Salário', type: 'income', color: '#10b981', icon: 'dollar-sign', is_fixed: false },
  { id: '2', name: 'Freelance', type: 'income', color: '#34d399', icon: 'briefcase', is_fixed: false },
  { id: '3', name: 'Outros Ganhos', type: 'income', color: '#6ee7b7', icon: 'trending-up', is_fixed: false },
  { id: '4', name: 'Alimentação', type: 'expense', color: '#ef4444', icon: 'utensils', is_fixed: false },
  { id: '5', name: 'Transporte', type: 'expense', color: '#f59e0b', icon: 'car', is_fixed: false },
  { id: '6', name: 'Moradia', type: 'expense', color: '#8b5cf6', icon: 'home', is_fixed: true },
  { id: '7', name: 'Contas Fixas', type: 'expense', color: '#ec4899', icon: 'file-text', is_fixed: true },
  { id: '8', name: 'Saúde', type: 'expense', color: '#06b6d4', icon: 'heart', is_fixed: false },
  { id: '9', name: 'Educação', type: 'expense', color: '#3b82f6', icon: 'book-open', is_fixed: false },
  { id: '10', name: 'Lazer', type: 'expense', color: '#f97316', icon: 'smile', is_fixed: false },
  { id: '11', name: 'Roupas', type: 'expense', color: '#a855f7', icon: 'shopping-bag', is_fixed: false },
  { id: '12', name: 'Outros Gastos', type: 'expense', color: '#64748b', icon: 'more-horizontal', is_fixed: false },
  { id: '13', name: 'Poupança', type: 'investment', color: '#059669', icon: 'piggy-bank', is_fixed: false },
  { id: '14', name: 'Ações', type: 'investment', color: '#0891b2', icon: 'trending-up', is_fixed: false },
  { id: '15', name: 'Renda Fixa', type: 'investment', color: '#7c3aed', icon: 'wallet', is_fixed: false },
  { id: '16', name: 'Criptomoedas', type: 'investment', color: '#ea580c', icon: 'bitcoin', is_fixed: false }
];

class StorageService {
  private KEYS = {
    CATEGORIES: 'financial_categories',
    TRANSACTIONS: 'financial_transactions',
    BUDGETS: 'financial_budgets'
  };

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (!localStorage.getItem(this.KEYS.CATEGORIES)) {
      localStorage.setItem(this.KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem(this.KEYS.TRANSACTIONS)) {
      localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEYS.BUDGETS)) {
      localStorage.setItem(this.KEYS.BUDGETS, JSON.stringify([]));
    }
  }

  getCategories(): Category[] {
    const data = localStorage.getItem(this.KEYS.CATEGORIES);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
  }

  getTransactions(): Transaction[] {
    const data = localStorage.getItem(this.KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  }

  getBudgets(): Budget[] {
    const data = localStorage.getItem(this.KEYS.BUDGETS);
    return data ? JSON.parse(data) : [];
  }

  addTransaction(transaction: Omit<Transaction, 'id' | 'created_at'>): Transaction {
    const transactions = this.getTransactions();
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    transactions.push(newTransaction);
    localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(transactions));
    return newTransaction;
  }

  deleteTransaction(id: string) {
    const transactions = this.getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(filtered));
  }

  setBudget(categoryId: string, month: string, limitAmount: number) {
    const budgets = this.getBudgets();
    const existingIndex = budgets.findIndex(
      b => b.category_id === categoryId && b.month === month
    );

    if (existingIndex >= 0) {
      budgets[existingIndex].limit_amount = limitAmount;
    } else {
      budgets.push({
        id: crypto.randomUUID(),
        category_id: categoryId,
        month,
        limit_amount: limitAmount
      });
    }

    localStorage.setItem(this.KEYS.BUDGETS, JSON.stringify(budgets));
  }

  importData(transactions: Transaction[]) {
    localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }

  clearAllData() {
    localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify([]));
    localStorage.setItem(this.KEYS.BUDGETS, JSON.stringify([]));
  }
}

export const storage = new StorageService();
