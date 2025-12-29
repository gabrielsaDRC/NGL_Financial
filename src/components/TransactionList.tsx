import { Trash2, TrendingUp, TrendingDown, PiggyBank, List } from 'lucide-react';
import { Transaction, Category } from '../lib/storage';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: string) => void;
}

export default function TransactionList({ transactions, categories, onDelete }: TransactionListProps) {
  const categoryMap = new Map(categories.map(c => [c.id, c]));

  function getTypeIcon(type: string) {
    switch (type) {
      case 'income':
        return <TrendingUp className="text-emerald-400" size={18} />;
      case 'expense':
        return <TrendingDown className="text-red-400" size={18} />;
      case 'investment':
        return <PiggyBank className="text-blue-400" size={18} />;
      default:
        return null;
    }
  }

  function getTypeLabel(type: string) {
    switch (type) {
      case 'income':
        return 'Receita';
      case 'expense':
        return 'Despesa';
      case 'investment':
        return 'Investimento';
      default:
        return type;
    }
  }

  function handleDelete(id: string, description: string) {
    if (confirm(`Deseja realmente excluir "${description}"?`)) {
      onDelete(id);
    }
  }

  return (
    <div className="bg-slate-800/30 backdrop-blur-xl border border-slate-700/50 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-800/50">
        <div className="flex items-center gap-3">
          <List className="text-cyan-400" size={28} />
          <h2 className="text-2xl font-bold text-white">Transações</h2>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Data
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Tipo
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Categoria
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Descrição
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Valor
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                  Nenhuma transação encontrada
                </td>
              </tr>
            ) : (
              transactions.map((txn) => {
                const category = txn.category_id ? categoryMap.get(txn.category_id) : null;
                return (
                  <tr key={txn.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                      {new Date(txn.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(txn.type)}
                        <span className="text-sm text-slate-300">{getTypeLabel(txn.type)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {category && (
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                          style={{
                            backgroundColor: category.color + '20',
                            borderColor: category.color + '40',
                            color: category.color
                          }}
                        >
                          {category.name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-white">
                      <div className="flex items-center gap-2">
                        {txn.description}
                        {txn.is_recurring && (
                          <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30">
                            Recorrente
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span
                        className={`text-sm font-bold ${
                          txn.type === 'income'
                            ? 'text-emerald-400'
                            : txn.type === 'expense'
                            ? 'text-red-400'
                            : 'text-blue-400'
                        }`}
                      >
                        {txn.type === 'income' ? '+' : '-'} R$ {Number(txn.amount).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleDelete(txn.id, txn.description)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/20 p-2 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
