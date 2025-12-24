
import React, { useState } from 'react';
import { Transaction, Student, View, FinancialInsight } from '../types';
import { analyzeFinancialStrategy } from '../services/geminiService';

interface Props {
  transactions: Transaction[];
  students: Student[];
  onAddTransaction: (t: Transaction) => void;
  onNavigate: (view: View) => void;
  persistedInsight: FinancialInsight | null;
  setPersistedInsight: (insight: FinancialInsight) => void;
}

const FinanceView: React.FC<Props> = ({ transactions, students, onAddTransaction, onNavigate, persistedInsight, setPersistedInsight }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ 
    description: '', 
    amount: '', 
    type: 'income' as 'income' | 'expense', 
    date: new Date().toISOString().split('T')[0], 
    invoiceNumber: '' 
  });

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;
  const isProfit = balance >= 0;
  const lateStudentsCount = students.filter(s => s.tuitionStatus === 'late').length;

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeFinancialStrategy(totalIncome, totalExpense, lateStudentsCount, transactions.slice(0, 15));
      setPersistedInsight(result);
    } catch (err) {
      setError("Falha na consultoria IA.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExportTransactions = () => {
    const headers = "Data,Descricao,Tipo,Valor,Status\n";
    const csvContent = transactions.map(t => 
      `${t.date},"${t.description}",${t.type === 'income' ? 'Receita' : 'Despesa'},${t.amount.toFixed(2)},${t.status}`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `financeiro-shekinah-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTransaction({ 
      id: Date.now().toString(), 
      description: formData.description, 
      amount: parseFloat(formData.amount), 
      type: formData.type, 
      date: formData.date, 
      status: 'confirmed', 
      invoiceNumber: formData.invoiceNumber 
    });
    setIsModalOpen(false);
    setFormData({ description: '', amount: '', type: 'income', date: new Date().toISOString().split('T')[0], invoiceNumber: '' });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 no-print">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entradas</p>
           <p className="text-2xl font-black text-emerald-600">R$ {totalIncome.toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Saídas</p>
           <p className="text-2xl font-black text-red-700">R$ {totalExpense.toLocaleString('pt-BR')}</p>
        </div>
        
        <div className={`p-6 rounded-[2.5rem] border-4 shadow-xl flex flex-col justify-center ${isProfit ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
           <p className={`text-[10px] font-black uppercase tracking-widest ${isProfit ? 'text-emerald-700' : 'text-red-700'}`}>
             SALDO ATUAL: {isProfit ? 'LUCRO' : 'PREJUÍZO'}
           </p>
           <p className={`text-3xl font-black ${isProfit ? 'text-emerald-700' : 'text-red-700'}`}>
             R$ {balance.toLocaleString('pt-BR')}
           </p>
        </div>

        <button onClick={handleAIAnalysis} disabled={isAnalyzing} className="p-6 rounded-[2.5rem] shadow-xl flex flex-col justify-center items-center text-center bg-red-800 border-4 border-amber-500/20 hover:scale-105 transition-all">
          <i className={`fas ${isAnalyzing ? 'fa-spinner fa-spin' : 'fa-wand-sparkles'} text-amber-500 mb-2`}></i>
          <p className="text-white font-black uppercase text-[10px]">Consultoria IA</p>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
             <h3 className="text-sm font-black text-red-950 uppercase italic mb-6">Ações de Relatório</h3>
             <div className="space-y-3">
                <button onClick={handleExportTransactions} className="w-full py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-[10px] font-black uppercase text-slate-600 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-3">
                   <i className="fas fa-file-csv"></i> Exportar Extrato (CSV)
                </button>
                <button onClick={() => window.print()} className="w-full py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-[10px] font-black uppercase text-slate-600 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-3">
                   <i className="fas fa-file-pdf"></i> Salvar como PDF
                </button>
             </div>
          </div>

          {persistedInsight && (
            <div className="bg-[#1a0505] p-8 rounded-[3rem] shadow-2xl border-4 border-amber-500/20 text-white animate-in slide-in-from-left">
               <h3 className="text-lg font-black uppercase italic text-amber-500 mb-4">Estratégias IA</h3>
               <p className="text-[12px] italic leading-relaxed text-slate-300 mb-6">"{persistedInsight.summary}"</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col no-print">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h3 className="font-black text-red-900 text-lg uppercase italic">Histórico de Movimentações</h3>
            <button onClick={() => setIsModalOpen(true)} className="bg-red-800 text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase shadow-xl hover:bg-black transition-all">
              <i className="fas fa-plus-circle mr-2"></i> Lançar Operação
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-10 py-6">Descrição</th>
                  <th className="px-10 py-6">Data</th>
                  <th className="px-10 py-6 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {transactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-10 py-6 font-black text-slate-700 text-sm italic uppercase">{t.description}</td>
                    <td className="px-10 py-6 text-[11px] font-bold text-slate-400">{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                    <td className={`px-10 py-6 text-base font-black text-right ${t.type === 'income' ? 'text-emerald-600' : 'text-red-700'}`}>
                      {t.type === 'income' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-lg overflow-hidden border-8 border-amber-500/10">
            <div className="bg-red-800 p-10 text-white flex justify-between items-center">
               <h3 className="text-2xl font-black italic uppercase">Lançamento</h3>
               <button onClick={() => setIsModalOpen(false)}><i className="fas fa-times"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-12 space-y-6">
              <input required className="w-full px-8 py-5 bg-slate-50 border-4 border-slate-100 rounded-[2rem] outline-none font-bold" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descrição..." />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" step="0.01" required className="w-full px-8 py-5 bg-slate-50 border-4 border-slate-100 rounded-[2rem] outline-none font-bold" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="Valor R$" />
                <select className="w-full px-8 py-5 bg-red-900 text-white rounded-[2rem] outline-none font-black" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as 'income' | 'expense'})}>
                  <option value="income">Receita</option>
                  <option value="expense">Despesa</option>
                </select>
              </div>
              <input type="date" className="w-full px-8 py-5 bg-slate-50 border-4 border-slate-100 rounded-[2rem] outline-none font-bold" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              <button type="submit" className="w-full py-6 bg-red-800 text-white font-black uppercase text-[12px] rounded-[2rem] shadow-2xl hover:bg-black transition-all">Salvar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceView;
