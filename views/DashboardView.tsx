
import React, { useState, useEffect } from 'react';
import { Student, Transaction, InventoryItem, View, SchoolInfo } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyzePedagogicalTrends, generateSchoolLogo } from '../services/geminiService';

interface Props {
  students: Student[];
  finance: Transaction[];
  inventory: InventoryItem[];
  onNavigate: (view: View) => void;
  schoolInfo: SchoolInfo;
  persistedTip: string | null;
  setPersistedTip: (tip: string) => void;
  onUpdateLogo: (url: string) => void;
}

const DashboardView: React.FC<Props> = ({ students, finance, inventory, onNavigate, schoolInfo, persistedTip, setPersistedTip, onUpdateLogo }) => {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportStep, setReportStep] = useState('');
  
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [loadingAiTip, setLoadingAiTip] = useState(!persistedTip);
  const [generatingLogo, setGeneratingLogo] = useState(false);
  const [tempLogoUrl, setTempLogoUrl] = useState<string | null>(null);
  
  const totalStudents = students.length;
  const latePayments = students.filter(s => s.tuitionStatus === 'late').length;
  
  const totalIncome = finance.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = finance.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;
  const isProfit = balance >= 0;
  
  const lowStockItems = inventory.filter(i => i.quantity <= i.minQuantity);

  useEffect(() => {
    const fetchAiTip = async () => {
      if (persistedTip) return; 
      setLoadingAiTip(true);
      try {
        const tip = await analyzePedagogicalTrends(students);
        setPersistedTip(tip);
      } catch (error) {
        setPersistedTip("Não foi possível realizar o diagnóstico automático agora.");
      } finally {
        setLoadingAiTip(false);
      }
    };
    fetchAiTip();
  }, [students, persistedTip, setPersistedTip]);

  useEffect(() => {
    if (isReportOpen || isLogoModalOpen || isGeneratingReport) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isReportOpen, isLogoModalOpen, isGeneratingReport]);

  const chartData = [
    { name: 'Nov/24', receita: 12000, despesa: 8000, saldo: 4000 },
    { name: 'Dez/24', receita: 15000, despesa: 9500, saldo: 5500 },
    { name: 'Jan/25', receita: totalIncome, despesa: totalExpense, saldo: balance },
  ];

  const handleStartReportGeneration = async () => {
    setIsGeneratingReport(true);
    const steps = [
      'Consolidando registros financeiros...',
      'Processando dados de inadimplência...',
      'Analisando estoque e patrimônio...',
      'Integrando parecer pedagógico IA...',
      'Finalizando documento oficial...'
    ];

    for (const step of steps) {
      setReportStep(step);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    setIsGeneratingReport(false);
    setIsReportOpen(true);
  };

  const handleGenerateLogo = async () => {
    setGeneratingLogo(true);
    setTempLogoUrl(null);
    try {
      const url = await generateSchoolLogo(schoolInfo.name, schoolInfo.slogan);
      setTempLogoUrl(url);
    } catch (error) {
      alert("Erro ao gerar logotipo. Tente novamente.");
    } finally {
      setGeneratingLogo(false);
    }
  };

  const handleApplyLogo = () => {
    if (tempLogoUrl) {
      onUpdateLogo(tempLogoUrl);
      setIsLogoModalOpen(false);
    }
  };

  const handleDownloadLogo = () => {
    if (tempLogoUrl) {
      const link = document.createElement('a');
      link.href = tempLogoUrl;
      link.download = `brasao-${schoolInfo.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const quickActions = [
    { label: 'Nova Matrícula', icon: 'fa-user-plus', color: 'bg-emerald-50 text-emerald-600', hover: 'hover:bg-emerald-600', target: 'students' as View },
    { label: 'Gerar Relatório', icon: 'fa-file-shield', color: 'bg-red-50 text-red-700', hover: 'hover:bg-red-700', action: handleStartReportGeneration },
    { label: 'Identidade Visual IA', icon: 'fa-palette', color: 'bg-amber-50 text-amber-600', hover: 'hover:bg-amber-600', action: () => setIsLogoModalOpen(true) },
    { label: 'Criar Prova IA', icon: 'fa-wand-sparkles', color: 'bg-amber-50 text-amber-600', hover: 'hover:bg-amber-600', target: 'academic' as View },
    { label: 'Registrar Gasto', icon: 'fa-hand-holding-dollar', color: 'bg-red-50 text-red-600', hover: 'hover:bg-red-900', target: 'finance' as View },
    { label: 'Status do Estoque', icon: 'fa-boxes-stacked', color: 'bg-slate-50 text-slate-500', hover: 'hover:bg-slate-600', target: 'inventory' as View },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 cursor-pointer hover:border-red-200 transition-all group" onClick={() => onNavigate('students')}>
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Corpo Discente</h3>
            <i className="fas fa-users text-slate-100 group-hover:text-red-100 transition-colors"></i>
          </div>
          <p className="text-3xl font-black text-red-900">{totalStudents}</p>
        </div>

        <div className={`bg-white p-6 rounded-[2rem] shadow-sm border-2 transition-all cursor-pointer group ${isProfit ? 'border-emerald-100 hover:border-emerald-500' : 'border-red-200 animate-pulse hover:border-red-500'}`} onClick={() => onNavigate('finance')}>
          <div className="flex justify-between items-center mb-1">
             <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Saldo do Mês</h3>
             <span className={`text-[8px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest ${isProfit ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {isProfit ? 'LUCRO' : 'PREJUÍZO'}
             </span>
          </div>
          <p className={`text-3xl font-black ${isProfit ? 'text-emerald-600' : 'text-red-700'}`}>
            R$ {balance.toLocaleString('pt-BR')}
          </p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 group" onClick={() => onNavigate('finance')}>
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Inadimplência</h3>
            <i className="fas fa-clock text-red-100"></i>
          </div>
          <p className="text-3xl font-black text-red-900">{latePayments}</p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 group" onClick={() => onNavigate('inventory')}>
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Alertas Estoque</h3>
            <i className="fas fa-box-open text-amber-100"></i>
          </div>
          <p className="text-3xl font-black text-amber-600">{lowStockItems.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-black text-red-900 uppercase italic">Desempenho Trimestral</h3>
            <div className={`px-4 py-2 rounded-xl flex items-center gap-2 border-2 ${isProfit ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
               <div className={`w-2 h-2 rounded-full ${isProfit ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
               <span className="text-[10px] font-black uppercase tracking-widest">Competência Atual em {isProfit ? 'LUCRO' : 'PREJUÍZO'}</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                   contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                   cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="receita" fill="#f59e0b" radius={[10, 10, 0, 0]} name="Entradas" />
                <Bar dataKey="despesa" fill="#991b1b" radius={[10, 10, 0, 0]} name="Saídas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-black text-red-900 mb-8 uppercase italic">Ações de Gestão</h3>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {quickActions.map((action, idx) => (
              <button 
                key={idx}
                onClick={() => action.target ? onNavigate(action.target) : action.action?.()}
                className={`flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all border border-slate-50 shadow-sm ${action.hover} hover:text-white group`}
              >
                <i className={`fas ${action.icon} text-lg mb-3 ${action.color} p-3 rounded-xl group-hover:bg-white group-hover:text-red-950 transition-all`}></i>
                <span className="font-black text-[9px] uppercase text-center leading-tight">{action.label}</span>
              </button>
            ))}
          </div>

          <div className={`mt-8 p-6 rounded-[2rem] border-2 transition-all duration-500 ${loadingAiTip ? 'bg-slate-50 border-slate-100 opacity-50' : 'bg-red-50 border-red-100 shadow-lg shadow-red-900/5'}`}>
             <div className="flex items-center gap-4">
                <div className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm ${loadingAiTip ? 'animate-pulse' : 'ring-4 ring-amber-500/10'}`}>
                   <i className={`fas ${loadingAiTip ? 'fa-circle-notch fa-spin' : 'fa-lightbulb'}`}></i>
                </div>
                <div className="flex-1">
                   <p className="text-[9px] font-black text-red-800 uppercase tracking-widest mb-1">Diagnóstico IA</p>
                   <p className="text-[10px] font-bold leading-tight italic text-slate-700">
                     {loadingAiTip ? "Analisando rendimento das turmas..." : persistedTip}
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* TELA DE GERAÇÃO DO RELATÓRIO (OPEN -> SAVE -> PRINT FLOW) */}
      {isGeneratingReport && (
        <div className="fixed inset-0 bg-red-950/95 backdrop-blur-2xl z-[300] flex items-center justify-center p-4">
          <div className="text-center space-y-8 animate-in zoom-in duration-500">
            <div className="relative w-32 h-32 mx-auto">
               <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
               <div className="absolute inset-0 border-4 border-t-amber-500 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <i className="fas fa-file-shield text-4xl text-white"></i>
               </div>
            </div>
            <div className="space-y-2">
               <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Gerando Relatório Gerencial</h3>
               <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">{reportStep}</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DO GERADOR DE LOGOTIPO IA - Refinado */}
      {isLogoModalOpen && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-xl z-[250] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border-4 border-amber-500/20 flex flex-col">
            <div className="bg-red-800 p-8 text-white flex justify-between items-center">
               <div className="flex items-center gap-4">
                  <i className="fas fa-shield-halved text-2xl text-amber-500"></i>
                  <h3 className="text-xl font-black italic uppercase">Identidade Visual Institucional</h3>
               </div>
               <button onClick={() => setIsLogoModalOpen(false)} className="bg-white/10 w-10 h-10 rounded-xl hover:bg-white/20 transition-colors">
                 <i className="fas fa-times"></i>
               </button>
            </div>
            <div className="p-10 text-center space-y-6">
               <div className="max-w-xs mx-auto">
                 <div className="aspect-square bg-slate-50 rounded-[3.5rem] border-4 border-dashed border-slate-100 flex items-center justify-center overflow-hidden relative group shadow-inner">
                    {tempLogoUrl ? (
                      <div className="relative w-full h-full p-6">
                        <img src={tempLogoUrl} className="w-full h-full object-contain drop-shadow-2xl" alt="Logotipo Gerado" />
                        <button 
                          onClick={handleDownloadLogo}
                          className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm w-12 h-12 rounded-2xl shadow-xl flex items-center justify-center text-red-800 hover:bg-red-800 hover:text-white transition-all"
                          title="Baixar Brasão"
                        >
                          <i className="fas fa-download"></i>
                        </button>
                      </div>
                    ) : generatingLogo ? (
                      <div className="flex flex-col items-center gap-4">
                         <div className="w-16 h-16 border-4 border-red-800 border-t-amber-500 rounded-full animate-spin"></div>
                         <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tecendo a Glória da Shekinah...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-slate-200">
                         <i className="fas fa-wand-magic-sparkles text-7xl mb-2 opacity-20"></i>
                         <p className="text-[10px] font-black uppercase opacity-50">Pronto para Gerar</p>
                      </div>
                    )}
                 </div>
               </div>

               <div className="space-y-2">
                 <h4 className="text-2xl font-black text-red-950 italic uppercase leading-none">{schoolInfo.name}</h4>
                 <p className="text-[10px] text-amber-600 font-black uppercase tracking-[0.3em]">{schoolInfo.slogan}</p>
                 <p className="text-sm text-slate-500 font-bold max-w-sm mx-auto pt-4 leading-relaxed">
                   Clique abaixo para que nossa IA de design crie um brasão acadêmico exclusivo representando a glória e o conhecimento.
                 </p>
               </div>

               <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    onClick={handleGenerateLogo} 
                    disabled={generatingLogo}
                    className="flex-1 py-5 bg-red-800 text-white rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    <i className={`fas ${generatingLogo ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
                    {tempLogoUrl ? 'Gerar Outra Versão' : 'Criar Brasão Oficial'}
                  </button>
                  {tempLogoUrl && (
                    <button 
                      onClick={handleApplyLogo}
                      className="flex-1 py-5 bg-amber-500 text-red-950 rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-amber-600 transition-all"
                    >
                      Definir como Brasão
                    </button>
                  )}
               </div>
            </div>
            <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Artes geradas por Inteligência Artificial © Centro Educacional Shekinah</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DO RELATÓRIO EXECUTIVO - FLUXO SALVAR/ABRIR -> IMPRIMIR */}
      {isReportOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-md z-[200] flex items-center justify-center p-0 md:p-4 modal-wrapper-print">
          <div className="bg-white w-full max-w-4xl rounded-none md:rounded-[3rem] shadow-2xl overflow-hidden border-0 md:border-4 border-amber-500/20 max-h-screen md:max-h-[90vh] flex flex-col">
            <div className="bg-red-800 p-8 text-white flex flex-col md:flex-row justify-between items-center no-print gap-6">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-amber-500">
                    <i className="fas fa-file-shield text-xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black italic uppercase leading-none">Relatório Gerencial Pronto</h3>
                    <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest mt-1">Salvar como PDF ou Enviar para Impressora</p>
                  </div>
               </div>
               <div className="flex gap-4 w-full md:w-auto">
                  <button onClick={handlePrint} className="flex-1 md:flex-none bg-amber-500 text-red-950 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-white transition-all flex items-center justify-center gap-3 group">
                    <i className="fas fa-save group-hover:scale-110 transition-transform"></i> Salvar / Imprimir PDF
                  </button>
                  <button onClick={() => setIsReportOpen(false)} className="bg-white/10 w-12 h-12 rounded-2xl hover:bg-red-600 transition-colors flex items-center justify-center">
                    <i className="fas fa-times"></i>
                  </button>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 md:p-12 printable-report bg-white custom-scrollbar">
              {/* Cabeçalho do Relatório */}
              <div className="flex justify-between items-start border-b-4 border-amber-500 pb-8 mb-10">
                <div className="flex gap-6 items-center">
                  <img src={schoolInfo.logoUrl} className="w-24 h-24 object-contain" alt="Logo" />
                  <div>
                    <h2 className="text-2xl font-black text-red-900 uppercase italic leading-none">{schoolInfo.name}</h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{schoolInfo.address}</p>
                    <p className="text-[10px] font-bold text-slate-400">{schoolInfo.phone} • {schoolInfo.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-red-800 uppercase tracking-widest">Documento Oficial</p>
                  <p className="text-sm font-black text-slate-800 mt-1">{new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              {/* Grid de KPIs do Relatório */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="p-6 bg-slate-50 rounded-3xl border-2 border-slate-100">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Visão Financeira</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-500 uppercase">Receitas:</span>
                      <span className="text-emerald-600 font-bold">R$ {totalIncome.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-500 uppercase">Despesas:</span>
                      <span className="text-red-700 font-bold">R$ {totalExpense.toLocaleString()}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between">
                      <span className="text-[10px] font-black text-slate-800 uppercase">Saldo Líquido:</span>
                      <span className={`text-sm font-black ${isProfit ? 'text-emerald-700' : 'text-red-700'}`}>R$ {balance.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-3xl border-2 border-slate-100">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Visão Acadêmica</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Total de Alunos:</span>
                      <span className="text-lg font-black text-red-900">{totalStudents}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Pendências:</span>
                      <span className="text-lg font-black text-amber-600">{latePayments}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-3xl border-2 border-slate-100">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Visão Operacional</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Reposição Estoque:</span>
                      <span className="text-lg font-black text-red-700">{lowStockItems.length} itens</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Saúde Operacional:</span>
                      <span className="text-[10px] font-black px-2 py-1 rounded bg-emerald-100 text-emerald-700 uppercase">Estável</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagnóstico de Inteligência Artificial */}
              <div className="mb-12">
                <h4 className="text-sm font-black text-red-900 uppercase italic mb-4 flex items-center gap-2">
                  <i className="fas fa-brain text-amber-500"></i> Parecer Estratégico IA
                </h4>
                <div className="p-8 bg-red-50 rounded-[2.5rem] border-2 border-red-100 relative">
                  <p className="text-sm italic font-bold text-slate-700 leading-relaxed italic">
                    "{persistedTip || "Análise de tendências pedagógicas não processada para este período."}"
                  </p>
                </div>
              </div>

              {/* Rodapé de Assinatura */}
              <div className="mt-20 flex justify-around items-center pt-10 border-t border-slate-100 text-center">
                <div className="flex flex-col items-center">
                  <div className="w-48 h-[1px] bg-slate-400 mb-2"></div>
                  <p className="text-[10px] font-black text-slate-800 uppercase">Direção Administrativa</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-48 h-[1px] bg-slate-400 mb-2"></div>
                  <p className="text-[10px] font-black text-slate-800 uppercase">Coordenação Pedagógica</p>
                </div>
              </div>

              <div className="mt-10 text-center">
                <p className="text-[8px] text-slate-300 font-bold uppercase tracking-[0.4em]">SISTEMA DE GESTÃO SHEKINAH v2.5 (2025)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
