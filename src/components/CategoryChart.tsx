import { Layers } from 'lucide-react';
import { CategorySpending } from '../lib/analysisService';

interface CategoryChartProps {
  categorySpending: CategorySpending[];
}

export default function CategoryChart({ categorySpending }: CategoryChartProps) {
  const total = categorySpending.reduce((sum, cs) => sum + cs.total, 0);

  return (
    <div className="bg-slate-800/30 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <Layers className="text-cyan-400" size={28} />
        <h2 className="text-2xl font-bold text-white">Gastos por Categoria</h2>
      </div>

      {categorySpending.length === 0 ? (
        <p className="text-slate-400 text-center py-8">Nenhum gasto registrado</p>
      ) : (
        <div className="space-y-4">
          {categorySpending.map((cs) => (
            <div key={cs.category.id} className="group hover:scale-102 transition-transform">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full shadow-lg"
                    style={{
                      backgroundColor: cs.category.color,
                      boxShadow: `0 0 10px ${cs.category.color}50`
                    }}
                  />
                  <span className="text-sm font-semibold text-white">
                    {cs.category.name}
                  </span>
                  {cs.isOverBudget && (
                    <span className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full border border-red-500/30">
                      Acima do orçamento
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">
                    R$ {cs.total.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {cs.percentage.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="relative h-4 bg-slate-700/50 rounded-full overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${cs.percentage}%`,
                    background: `linear-gradient(90deg, ${cs.category.color}, ${cs.category.color}dd)`,
                    boxShadow: `0 0 20px ${cs.category.color}40`
                  }}
                />
              </div>

              {cs.budgetLimit && (
                <p className="text-xs text-slate-400 mt-1">
                  Orçamento: R$ {cs.budgetLimit.toFixed(2)} • {' '}
                  {cs.isOverBudget ? (
                    <span className="text-red-400 font-medium">
                      +R$ {(cs.total - cs.budgetLimit).toFixed(2)} excedido
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-medium">
                      R$ {(cs.budgetLimit - cs.total).toFixed(2)} disponível
                    </span>
                  )}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {total > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Total de Gastos</span>
            <span className="text-xl font-black bg-gradient-to-r from-red-400 to-orange-400 text-transparent bg-clip-text">
              R$ {total.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
