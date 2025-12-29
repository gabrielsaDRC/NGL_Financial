import { Transaction, Category, storage } from './storage';

export const excelService = {
  exportToCSV() {
    const transactions = storage.getTransactions();
    const categories = storage.getCategories();
    const categoryMap = new Map(categories.map(c => [c.id, c]));

    const headers = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor', 'Recorrente', 'Período'];
    const rows = transactions.map(t => {
      const category = t.category_id ? categoryMap.get(t.category_id) : null;
      return [
        t.date,
        t.type === 'income' ? 'Receita' : t.type === 'expense' ? 'Despesa' : 'Investimento',
        category?.name || 'Sem categoria',
        t.description,
        t.amount.toString(),
        t.is_recurring ? 'Sim' : 'Não',
        t.recurrence_period || ''
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `financeiro_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  async importFromCSV(file: File): Promise<{ success: number; errors: string[] }> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      const errors: string[] = [];
      const importedTransactions: Transaction[] = [];
      const categories = storage.getCategories();

      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter(line => line.trim());

          if (lines.length < 2) {
            resolve({ success: 0, errors: ['Arquivo vazio ou inválido'] });
            return;
          }

          const categoryMap = new Map(categories.map(c => [c.name.toLowerCase(), c]));

          for (let i = 1; i < lines.length; i++) {
            try {
              const values = lines[i].match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, '').trim());

              if (!values || values.length < 5) continue;

              const [date, typeStr, categoryName, description, amountStr] = values;

              const type = typeStr.toLowerCase().includes('receita') ? 'income'
                         : typeStr.toLowerCase().includes('investimento') ? 'investment'
                         : 'expense';

              const category = categoryMap.get(categoryName.toLowerCase());
              const amount = parseFloat(amountStr.replace(',', '.'));

              if (isNaN(amount)) {
                errors.push(`Linha ${i + 1}: Valor inválido`);
                continue;
              }

              importedTransactions.push({
                id: crypto.randomUUID(),
                date,
                type,
                category_id: category?.id || null,
                description,
                amount,
                is_recurring: values[5]?.toLowerCase() === 'sim',
                recurrence_period: values[6] as any || null,
                created_at: new Date().toISOString()
              });
            } catch (err) {
              errors.push(`Linha ${i + 1}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
            }
          }

          storage.importData(importedTransactions);
          resolve({ success: importedTransactions.length, errors });
        } catch (err) {
          resolve({ success: 0, errors: ['Erro ao processar arquivo: ' + (err instanceof Error ? err.message : 'Erro desconhecido')] });
        }
      };

      reader.onerror = () => {
        resolve({ success: 0, errors: ['Erro ao ler arquivo'] });
      };

      reader.readAsText(file, 'UTF-8');
    });
  },

  downloadTemplate() {
    const categories = storage.getCategories();
    const headers = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor', 'Recorrente', 'Período'];
    const exampleRows = [
      ['2024-01-15', 'Receita', 'Salário', 'Salário mensal', '5000.00', 'Sim', 'monthly'],
      ['2024-01-16', 'Despesa', 'Alimentação', 'Supermercado', '350.50', 'Não', ''],
      ['2024-01-20', 'Investimento', 'Poupança', 'Aplicação mensal', '500.00', 'Sim', 'monthly']
    ];

    const categoryList = '\n\nCategorias disponíveis:\n' + categories.map(c => `${c.name} (${c.type})`).join('\n');

    const csvContent = [
      headers.join(','),
      ...exampleRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n') + categoryList;

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'modelo_importacao.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
