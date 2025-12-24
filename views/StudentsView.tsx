
import React, { useState } from 'react';
import { Student, PedagogicalProfile, View } from '../types';

interface Props {
  students: Student[];
  onAdd: (student: Student) => void;
  onUpdate: (student: Student) => void;
  onDelete: (id: string) => void;
  onNavigate: (view: View) => void;
}

const StudentsView: React.FC<Props> = ({ students, onAdd, onUpdate, onDelete, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const defaultFormData: Student = {
    id: '', name: '', enrollment: '', class: '', parentName: '', whatsapp: '', status: 'active',
    tuitionStatus: 'paid', tuitionAmount: 850.00, dueDate: '10', birthDate: '2015-01-01', grades: {},
    observations: ''
  };

  const [formData, setFormData] = useState<Student>(defaultFormData);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.enrollment.includes(searchTerm)
  );

  const openModal = (student?: Student) => {
    if (student) { setEditingStudent(student); setFormData({ ...student }); }
    else { setEditingStudent(null); setFormData({ ...defaultFormData, enrollment: `2025${Math.floor(Math.random() * 900) + 100}` }); }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) onUpdate(formData); else onAdd({ ...formData, id: Date.now().toString() });
    setIsModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = "ID,Nome,Matricula,Turma,Responsavel,WhatsApp,Status,Financeiro\n";
    const csvContent = students.map(s => 
      `${s.id},"${s.name}",${s.enrollment},"${s.class}","${s.parentName}",${s.whatsapp},${s.status},${s.tuitionStatus}`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `lista-alunos-shekinah-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between no-print">
        <div className="relative w-full md:w-96">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
          <input type="text" placeholder="Buscar aluno..." className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={handleExportCSV} className="flex-1 md:flex-none bg-slate-50 text-slate-600 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-800 hover:text-white transition-all border border-slate-100">
            <i className="fas fa-download mr-2"></i> Exportar CSV
          </button>
          <button onClick={() => openModal()} className="flex-1 md:flex-none bg-amber-500 text-red-950 px-8 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-red-800 hover:text-white transition-all shadow-lg">
            Nova Matrícula
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden no-print">
        <table className="w-full text-left">
          <thead className="bg-red-50 text-red-900 text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-8 py-6">Aluno / Classe</th>
              <th className="px-8 py-6">WhatsApp / Responsável</th>
              <th className="px-8 py-6">Status Financeiro</th>
              <th className="px-8 py-6 text-right">Ações Rápidas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredStudents.map(student => (
              <tr key={student.id} className="hover:bg-red-50/30 group transition-colors">
                <td className="px-8 py-6">
                  <p className="font-black text-slate-800 text-sm italic">{student.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{student.class} • #{student.enrollment}</p>
                </td>
                <td className="px-8 py-6">
                  <p className="text-[11px] font-black text-slate-700">{student.parentName}</p>
                  <span className="text-emerald-600 font-black text-[10px]"><i className="fab fa-whatsapp mr-1"></i> {student.whatsapp}</span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">R$ {student.tuitionAmount.toFixed(2)}</span>
                    <button 
                      onClick={() => onNavigate('finance')}
                      className={`text-[8px] self-start mt-1 font-black px-3 py-1 rounded-lg uppercase tracking-widest ${student.tuitionStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700 animate-pulse'}`}
                    >
                      {student.tuitionStatus === 'paid' ? 'Em Dia' : 'Pendência'}
                    </button>
                  </div>
                </td>
                <td className="px-8 py-6 text-right space-x-2">
                  <button onClick={() => onNavigate('academic')} className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white transition-all" title="Pedagógico"><i className="fas fa-microchip text-xs"></i></button>
                  <button onClick={() => openModal(student)} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 hover:bg-red-800 hover:text-white transition-all"><i className="fas fa-edit text-xs"></i></button>
                  <button onClick={() => onDelete(student.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"><i className="fas fa-trash text-xs"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-md z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-3xl overflow-hidden border-4 border-amber-500/20 max-h-[90vh] flex flex-col">
            <div className="bg-red-800 p-8 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-4">
                <i className="fas fa-user-plus text-2xl text-amber-500"></i>
                <h3 className="text-xl font-black italic uppercase">{editingStudent ? 'Editar Registro' : 'Nova Matrícula'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/10 w-10 h-10 rounded-xl hover:bg-white/20 transition-colors"><i className="fas fa-times"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nome Completo do Aluno</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: João da Silva..." />
                </div>
                
                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nome do Responsável</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" value={formData.parentName} onChange={e => setFormData({...formData, parentName: e.target.value})} placeholder="Nome completo do pai, mãe ou tutor..." />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Turma / Série</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" value={formData.class} onChange={e => setFormData({...formData, class: e.target.value})} placeholder="Ex: 1º Ano B..." />
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">WhatsApp de Contato</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} placeholder="(00) 00000-0000" />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Valor da Mensalidade (R$)</label>
                  <input 
                    required 
                    type="number" 
                    step="0.01" 
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" 
                    value={formData.tuitionAmount} 
                    onChange={e => setFormData({...formData, tuitionAmount: parseFloat(e.target.value)})} 
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Dia de Vencimento</label>
                  <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} placeholder="Ex: 05, 10, 15..." />
                </div>

                <div className="col-span-full">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Observações Gerais</label>
                  <textarea 
                    rows={3}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold text-red-950 focus:border-red-800 transition-all resize-none" 
                    value={formData.observations || ''} 
                    onChange={e => setFormData({...formData, observations: e.target.value})} 
                    placeholder="Informações adicionais, restrições médicas, avisos pedagógicos..."
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 font-black uppercase tracking-widest text-[10px] text-slate-400 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 transition-all">Cancelar</button>
                <button type="submit" className="flex-[2] py-5 bg-red-800 text-white font-black uppercase text-[10px] rounded-2xl shadow-xl hover:bg-red-950 transition-all flex items-center justify-center gap-3">
                  <i className="fas fa-save"></i>
                  {editingStudent ? 'Salvar Alterações' : 'Efetivar Matrícula'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsView;
