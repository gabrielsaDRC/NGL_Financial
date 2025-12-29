import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, Download, Upload, FileSpreadsheet, Activity, BarChart3, Zap } from 'lucide-react';
import { storage, Transaction, Category, Budget } from '../lib/storage';
import { analysisService } from '../lib/analysisService';
import { excelService } from '../lib/excelService';
import TransactionList from './TransactionList';
import AddTransaction from './AddTransaction';
import InsightsPanel from './InsightsPanel';
import CategoryChart from './CategoryChart';

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().substring(0, 7)
  );

  useEffect(() => {
    loadData();
  }, [selectedMonth]);

  function loadData() {
    const cats = storage.getCategories();
    const allTxns = storage.getTransactions();
    const filteredTxns = allTxns.filter(t => t.date.startsWith(selectedMonth));
    const buds = storage.getBudgets().filter(b => b.month === selectedMonth);

    setCategories(cats);
    setTransactions(filteredTxns);
    setBudgets(buds);
  }

  const summary = analysisService.calculateSummary(transactions);
  const categorySpending = analysisService.analyzeByCategory(transactions, categories, budgets);
  const allTransactions = storage.getTransactions();
  const trends = analysisService.calculateMonthlyTrends(allTransactions, 6);
  const insights = analysisService.generateInsights(summary, categorySpending, trends);

  function handleExport() {
    excelService.exportToCSV();
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await excelService.importFromCSV(file);

    if (result.success > 0) {
      alert(`${result.success} transações importadas com sucesso!`);
      loadData();
    }

    if (result.errors.length > 0) {
      console.error('Import errors:', result.errors);
      alert(`Erros encontrados:\n${result.errors.slice(0, 5).join('\n')}`);
    }

    e.target.value = '';
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxIDEuNzktNCAzLjk5LTRIMzZ2NGguMDF6TTM2IDMwdi00YzIuMjEgMCA0IDEuNzkgNCA0aC00em0wLThjMi4yMSAwIDQtMS43OSA0LTRoLTRjMCAyLjIxIDEuNzkgNCA0IDR6bTQtOGgtNGMyLjIxIDAgNCAxLjc5IDQgNHYtNHptMCAxMmMwIDIuMjEtMS43OSA0LTQgNHYtNGg0em0wIDhjMCAyLjIxLTEuNzkgNC00IDR2LTRoNHptMCAxMmMwIDIuMjEtMS43OSA0LTQgNHYtNGg0eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>

      <div className="relative max-w-[1800px] mx-auto px-6 py-8">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
              <Activity className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 text-transparent bg-clip-text">
                Controle Financeiro
              </h1>
              <p className="text-slate-400 text-lg mt-1">Sistema Inteligente de Gestão Financeira</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-5 py-3 bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 text-white rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
          />

          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 font-semibold flex items-center gap-2 hover:scale-105"
          >
            <Zap size={18} />
            Nova Transação
          </button>

          <button
            onClick={handleExport}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 font-semibold flex items-center gap-2 hover:scale-105"
          >
            <Download size={18} />
            Exportar
          </button>

          <label className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300 font-semibold flex items-center gap-2 cursor-pointer hover:scale-105">
            <Upload size={18} />
            Importar
            <input
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="hidden"
            />
          </label>

          <button
            onClick={() => excelService.downloadTemplate()}
            className="px-6 py-3 bg-slate-700/50 backdrop-blur-xl border border-slate-600/50 text-slate-200 rounded-xl hover:bg-slate-600/50 transition-all duration-300 font-semibold flex items-center gap-2 hover:scale-105"
          >
            <FileSpreadsheet size={18} />
            Modelo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group relative overflow-hidden bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 backdrop-blur-xl border border-emerald-500/20 rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-400/20 to-transparent rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-emerald-400 font-bold text-sm uppercase tracking-wider">Receitas</span>
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <TrendingUp className="text-emerald-400" size={24} />
                </div>
              </div>
              <p className="text-4xl font-black text-white mb-1">
                R$ {summary.totalIncome.toFixed(2)}
              </p>
              <div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full mt-3"></div>
            </div>
          </div>

          <div className="group relative overflow-hidden bg-gradient-to-br from-red-500/10 to-red-600/5 backdrop-blur-xl border border-red-500/20 rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-400/20 to-transparent rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-red-400 font-bold text-sm uppercase tracking-wider">Despesas</span>
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <TrendingDown className="text-red-400" size={24} />
                </div>
              </div>
              <p className="text-4xl font-black text-white mb-1">
                R$ {summary.totalExpenses.toFixed(2)}
              </p>
              <div className="h-1 bg-gradient-to-r from-red-400 to-orange-500 rounded-full mt-3"></div>
            </div>
          </div>

          <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-blue-400 font-bold text-sm uppercase tracking-wider">Investimentos</span>
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <PiggyBank className="text-blue-400" size={24} />
                </div>
              </div>
              <p className="text-4xl font-black text-white mb-1">
                R$ {summary.totalInvestments.toFixed(2)}
              </p>
              <div className="h-1 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full mt-3"></div>
            </div>
          </div>

          <div className={`group relative overflow-hidden bg-gradient-to-br ${summary.balance >= 0 ? 'from-purple-500/10 to-purple-600/5 border-purple-500/20' : 'from-orange-500/10 to-orange-600/5 border-orange-500/20'} backdrop-blur-xl border rounded-2xl p-6 hover:scale-105 transition-all duration-300 hover:shadow-2xl ${summary.balance >= 0 ? 'hover:shadow-purple-500/20' : 'hover:shadow-orange-500/20'}`}>
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${summary.balance >= 0 ? 'from-purple-400/20' : 'from-orange-400/20'} to-transparent rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500`}></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className={`${summary.balance >= 0 ? 'text-purple-400' : 'text-orange-400'} font-bold text-sm uppercase tracking-wider`}>Saldo</span>
                <div className={`p-2 ${summary.balance >= 0 ? 'bg-purple-500/20' : 'bg-orange-500/20'} rounded-lg`}>
                  <DollarSign className={summary.balance >= 0 ? 'text-purple-400' : 'text-orange-400'} size={24} />
                </div>
              </div>
              <p className={`text-4xl font-black ${summary.balance >= 0 ? 'text-white' : 'text-white'} mb-1`}>
                R$ {summary.balance.toFixed(2)}
              </p>
              <div className={`h-1 bg-gradient-to-r ${summary.balance >= 0 ? 'from-purple-400 to-pink-500' : 'from-orange-400 to-red-500'} rounded-full mt-3`}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <CategoryChart categorySpending={categorySpending} />
          </div>

          <div>
            <InsightsPanel insights={insights} />
          </div>
        </div>

        <div className="mb-8">
          <div className="bg-slate-800/30 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="text-cyan-400" size={28} />
              <h2 className="text-2xl font-bold text-white">Tendências Mensais</h2>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[600px] h-64 flex items-end gap-4 px-4">
                {trends.map((trend, index) => {
                  const maxValue = Math.max(...trends.map(t => Math.max(t.income, t.expenses)));
                  const incomeHeight = (trend.income / maxValue) * 100;
                  const expenseHeight = (trend.expenses / maxValue) * 100;

                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex gap-2 items-end h-48">
                        <div
                          className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg transition-all duration-500 hover:from-emerald-400 hover:to-emerald-300 group relative"
                          style={{ height: `${incomeHeight}%` }}
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            R$ {trend.income.toFixed(0)}
                          </div>
                        </div>
                        <div
                          className="flex-1 bg-gradient-to-t from-red-500 to-red-400 rounded-t-lg transition-all duration-500 hover:from-red-400 hover:to-red-300 group relative"
                          style={{ height: `${expenseHeight}%` }}
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            R$ {trend.expenses.toFixed(0)}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">
                        {new Date(trend.month + '-01').toLocaleDateString('pt-BR', { month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-emerald-500 to-emerald-400 rounded"></div>
                  <span className="text-sm text-slate-400">Receitas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-red-500 to-red-400 rounded"></div>
                  <span className="text-sm text-slate-400">Despesas</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <TransactionList
          transactions={transactions}
          categories={categories}
          onDelete={(id) => {
            storage.deleteTransaction(id);
            loadData();
          }}
        />
      </div>

      {showAddModal && (
        <AddTransaction
          categories={categories}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            loadData();
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}
