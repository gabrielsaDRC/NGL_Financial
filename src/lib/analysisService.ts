import { Transaction, Category, Budget } from './storage';

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  totalInvestments: number;
  balance: number;
  savingsRate: number;
}

export interface CategorySpending {
  category: Category;
  total: number;
  percentage: number;
  isOverBudget: boolean;
  budgetLimit?: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface Insight {
  type: 'warning' | 'success' | 'info' | 'suggestion';
  title: string;
  message: string;
  category?: string;
  amount?: number;
}

export const analysisService = {
  calculateSummary(transactions: Transaction[]): FinancialSummary {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const investments = transactions
      .filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = income - expenses - investments;
    const savingsRate = income > 0 ? ((investments / income) * 100) : 0;

    return {
      totalIncome: income,
      totalExpenses: expenses,
      totalInvestments: investments,
      balance,
      savingsRate
    };
  },

  analyzeByCategory(transactions: Transaction[], categories: Category[], budgets: Budget[] = []): CategorySpending[] {
    const categoryMap = new Map(categories.map(c => [c.id, c]));
    const budgetMap = new Map(budgets.map(b => [b.category_id, b.limit_amount]));

    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

    const categoryTotals = new Map<string, number>();

    expenseTransactions.forEach(t => {
      if (t.category_id) {
        const current = categoryTotals.get(t.category_id) || 0;
        categoryTotals.set(t.category_id, current + Number(t.amount));
      }
    });

    const result: CategorySpending[] = [];

    categoryTotals.forEach((total, categoryId) => {
      const category = categoryMap.get(categoryId);
      if (category) {
        const budgetLimit = budgetMap.get(categoryId);
        result.push({
          category,
          total,
          percentage: totalExpenses > 0 ? (total / totalExpenses) * 100 : 0,
          isOverBudget: budgetLimit ? total > budgetLimit : false,
          budgetLimit
        });
      }
    });

    return result.sort((a, b) => b.total - a.total);
  },

  calculateMonthlyTrends(transactions: Transaction[], months: number = 6): MonthlyTrend[] {
    const monthlyData = new Map<string, { income: number; expenses: number }>();

    transactions.forEach(t => {
      const month = t.date.substring(0, 7);
      const current = monthlyData.get(month) || { income: 0, expenses: 0 };

      if (t.type === 'income') {
        current.income += Number(t.amount);
      } else if (t.type === 'expense') {
        current.expenses += Number(t.amount);
      }

      monthlyData.set(month, current);
    });

    const trends: MonthlyTrend[] = Array.from(monthlyData.entries())
      .map(([month, data]) => ({
        month,
        income: data.income,
        expenses: data.expenses,
        balance: data.income - data.expenses
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-months);

    return trends;
  },

  generateInsights(
    summary: FinancialSummary,
    categorySpending: CategorySpending[],
    trends: MonthlyTrend[]
  ): Insight[] {
    const insights: Insight[] = [];

    if (summary.balance < 0) {
      insights.push({
        type: 'warning',
        title: 'Saldo Negativo',
        message: `Você está gastando R$ ${Math.abs(summary.balance).toFixed(2)} a mais do que ganha. É importante reduzir despesas urgentemente.`,
        amount: Math.abs(summary.balance)
      });
    } else if (summary.balance > 0) {
      insights.push({
        type: 'success',
        title: 'Saldo Positivo',
        message: `Parabéns! Você economizou R$ ${summary.balance.toFixed(2)} este período.`,
        amount: summary.balance
      });
    }

    if (summary.savingsRate < 10 && summary.totalIncome > 0) {
      insights.push({
        type: 'warning',
        title: 'Taxa de Poupança Baixa',
        message: `Sua taxa de investimento é de apenas ${summary.savingsRate.toFixed(1)}%. O ideal é poupar pelo menos 20% da renda.`
      });
    } else if (summary.savingsRate >= 20) {
      insights.push({
        type: 'success',
        title: 'Excelente Taxa de Poupança',
        message: `Você está investindo ${summary.savingsRate.toFixed(1)}% da sua renda. Continue assim!`
      });
    }

    categorySpending.forEach(cs => {
      if (cs.isOverBudget && cs.budgetLimit) {
        const excess = cs.total - cs.budgetLimit;
        insights.push({
          type: 'warning',
          title: 'Orçamento Excedido',
          message: `Você gastou R$ ${excess.toFixed(2)} a mais em ${cs.category.name} do que o planejado.`,
          category: cs.category.name,
          amount: excess
        });
      }

      if (cs.percentage > 30) {
        insights.push({
          type: 'info',
          title: 'Categoria de Alto Gasto',
          message: `${cs.category.name} representa ${cs.percentage.toFixed(1)}% dos seus gastos (R$ ${cs.total.toFixed(2)}). Considere formas de reduzir.`,
          category: cs.category.name,
          amount: cs.total
        });
      }
    });

    if (trends.length >= 3) {
      const recentTrends = trends.slice(-3);
      const isIncreasingExpenses = recentTrends.every((t, i) =>
        i === 0 || t.expenses > recentTrends[i - 1].expenses
      );

      if (isIncreasingExpenses) {
        insights.push({
          type: 'warning',
          title: 'Gastos em Alta',
          message: 'Seus gastos têm aumentado nos últimos 3 meses. Revise suas despesas e identifique onde pode economizar.'
        });
      }
    }

    if (summary.balance > 0) {
      const monthlySurplus = summary.balance;
      const emergencyFund = summary.totalExpenses * 6;

      if (monthlySurplus > 0) {
        insights.push({
          type: 'suggestion',
          title: 'Sugestão de Investimento',
          message: `Com seu saldo positivo de R$ ${monthlySurplus.toFixed(2)}, considere:\n• Fundo de Emergência: ${emergencyFund > 0 ? `meta de R$ ${emergencyFund.toFixed(2)}` : 'criar reserva de 6 meses de despesas'}\n• Renda Fixa: para segurança e liquidez\n• Ações/Fundos: para crescimento a longo prazo`,
          amount: monthlySurplus
        });
      }
    }

    const topCategories = categorySpending.slice(0, 3);
    if (topCategories.length > 0) {
      const suggestions = topCategories.map(cs =>
        `${cs.category.name}: R$ ${cs.total.toFixed(2)} (${cs.percentage.toFixed(1)}%)`
      ).join('\n• ');

      insights.push({
        type: 'info',
        title: 'Maiores Despesas',
        message: `Suas principais categorias de gasto são:\n• ${suggestions}\n\nRevise esses itens para encontrar oportunidades de economia.`
      });
    }

    if (trends.length >= 2) {
      const avgExpenses = trends.reduce((sum, t) => sum + t.expenses, 0) / trends.length;
      const currentMonth = trends[trends.length - 1];

      if (currentMonth.expenses > avgExpenses * 1.2) {
        insights.push({
          type: 'warning',
          title: 'Gastos Acima da Média',
          message: `Este mês você gastou R$ ${currentMonth.expenses.toFixed(2)}, ${((currentMonth.expenses / avgExpenses - 1) * 100).toFixed(0)}% acima da sua média mensal.`
        });
      }
    }

    return insights;
  },

  calculateAverages(transactions: Transaction[], months: number = 3) {
    const trends = this.calculateMonthlyTrends(transactions, months);

    if (trends.length === 0) {
      return {
        avgIncome: 0,
        avgExpenses: 0,
        avgBalance: 0,
        avgSavingsRate: 0
      };
    }

    const avgIncome = trends.reduce((sum, t) => sum + t.income, 0) / trends.length;
    const avgExpenses = trends.reduce((sum, t) => sum + t.expenses, 0) / trends.length;
    const avgBalance = trends.reduce((sum, t) => sum + t.balance, 0) / trends.length;
    const avgSavingsRate = avgIncome > 0 ? ((avgBalance / avgIncome) * 100) : 0;

    return {
      avgIncome,
      avgExpenses,
      avgBalance,
      avgSavingsRate
    };
  }
};
