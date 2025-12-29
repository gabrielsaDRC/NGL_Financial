import { AlertTriangle, CheckCircle, Info, Lightbulb, Sparkles } from 'lucide-react';
import { Insight } from '../lib/analysisService';

interface InsightsPanelProps {
  insights: Insight[];
}

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  function getIcon(type: string) {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="text-orange-400" size={20} />;
      case 'success':
        return <CheckCircle className="text-emerald-400" size={20} />;
      case 'suggestion':
        return <Lightbulb className="text-yellow-400" size={20} />;
      default:
        return <Info className="text-cyan-400" size={20} />;
    }
  }

  function getStyles(type: string) {
    switch (type) {
      case 'warning':
        return 'bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20';
      case 'success':
        return 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20';
      case 'suggestion':
        return 'bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20';
      default:
        return 'bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/20';
    }
  }

  return (
    <div className="bg-slate-800/30 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Sparkles className="text-cyan-400" size={28} />
        <h2 className="text-2xl font-bold text-white">Insights</h2>
      </div>

      {insights.length === 0 ? (
        <p className="text-slate-400 text-center py-8">
          Adicione transações para ver análises
        </p>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {insights.map((insight, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border backdrop-blur-sm transition-all duration-300 ${getStyles(insight.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getIcon(insight.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white mb-1">
                    {insight.title}
                  </h3>
                  <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                    {insight.message}
                  </p>
                  {insight.category && (
                    <span className="inline-block mt-2 text-xs bg-slate-700/50 text-slate-300 px-2 py-1 rounded-lg border border-slate-600/50">
                      {insight.category}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(51, 65, 85, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(100, 116, 139, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.7);
        }
      `}</style>
    </div>
  );
}
