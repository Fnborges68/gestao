
import React, { useState, useMemo } from 'react';
import { StaffMember, Role, View } from '../types';

interface Props {
  staff: StaffMember[];
  onAdd: (member: StaffMember) => void;
  onUpdate: (member: StaffMember) => void;
  onDelete: (id: string) => void;
  onNavigate: (view: View) => void;
}

const StaffView: React.FC<Props> = ({ staff, onAdd, onUpdate, onDelete, onNavigate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
  const [filterRole, setFilterRole] = useState<Role | 'all'>('all');
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState<Partial<StaffMember>>({
    name: '',
    email: '',
    role: 'professor',
    password: '',
    phone: '',
    document: '',
    admissionDate: new Date().toISOString().split('T')[0],
    status: 'active'
  });

  const roleLabels: Record<Role, string> = {
    diretor: 'Direção Geral',
    financeiro: 'Gestão Financeira',
    professor: 'Corpo Docente',
    comprador: 'Gestão de Suprimentos',
    auxiliar: 'Auxiliar Administrativo'
  };

  const rolePermissions: Record<Role, string[]> = {
    diretor: ['Acesso Administrativo Total', 'Gestão de RH', 'Configurações do Sistema', 'Auditoria Geral'],
    financeiro: ['Conciliação Bancária', 'Gestão de Receitas', 'Relatórios Fiscais', 'Cobranças'],
    professor: ['Diário de Classe Digital', 'Assistente IA', 'Banco de Avaliações', 'Ficha Discente'],
    comprador: ['Inventário de Patrimônio', 'Cotações de Compra', 'Baixa de Insumos'],
    auxiliar: ['Consulta de Alunos', 'Comunicação Interna', 'Apoio Administrativo']
  };

  const filteredStaff = useMemo(() => {
    if (filterRole === 'all') return staff;
    return staff.filter(s => s.role === filterRole);
  }, [staff, filterRole]);

  const openModal = (member?: StaffMember) => {
    setShowPassword(false);
    if (member) {
      setEditingMember(member);
      setFormData(member);
    } else {
      setEditingMember(null);
      setFormData({ 
        name: '', 
        email: '', 
        role: 'professor', 
        password: Math.random().toString(36).slice(-8), 
        phone: '',
        document: '',
        admissionDate: new Date().toISOString().split('T')[0],
        status: 'active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      onUpdate(formData as StaffMember);
    } else {
      onAdd({ 
        ...formData, 
        id: Date.now().toString(), 
        avatar: `https://i.pravatar.cc/150?u=${formData.email}` 
      } as StaffMember);
    }
    setIsModalOpen(false);
  };

  const handleWhatsAppContact = (member: StaffMember) => {
    if (!member.phone) {
      alert(`O colaborador ${member.name} não possui contato registrado.`);
      return;
    }
    const cleanPhone = member.phone.replace(/\D/g, '');
    const message = encodeURIComponent(`Prezada(o) ${member.name.split(' ')[0]}, o Centro Educacional Shekinah deseja tratar de assuntos administrativos.`);
    window.open(`https://wa.me/55${cleanPhone}?text=${message}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div>
          <h3 className="text-2xl font-black text-red-950 uppercase tracking-tighter italic leading-none">Equipe Institucional</h3>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-3 italic">Painel de gerenciamento de identidades e códigos de acesso.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="bg-white p-1.5 rounded-2xl border border-slate-100 flex gap-1 shadow-sm">
            <button 
              onClick={() => setFilterRole('all')}
              className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${filterRole === 'all' ? 'bg-red-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Todos
            </button>
            {Object.keys(roleLabels).map((r) => (
              <button 
                key={r}
                onClick={() => setFilterRole(r as Role)}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${filterRole === r ? 'bg-amber-500 text-red-950 shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                {roleLabels[r as Role].split(' ')[0]}
              </button>
            ))}
          </div>

          <button 
            onClick={() => openModal()}
            className="bg-red-800 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-3 hover:bg-red-900 shadow-xl shadow-red-100 transition-all ml-auto"
          >
            <i className="fas fa-user-plus"></i> Credenciar Novo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
        {filteredStaff.map(member => (
          <div key={member.id} className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 flex flex-col hover:shadow-2xl hover:shadow-red-900/5 transition-all duration-500 group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12 rounded-full opacity-5 blur-3xl transition-all group-hover:scale-150 ${
              member.role === 'diretor' ? 'bg-amber-500' : 'bg-red-800'
            }`}></div>

            <div className="flex items-start justify-between mb-6 relative z-10">
              <div className="relative">
                <div className="w-20 h-20 rounded-3xl overflow-hidden border-4 border-slate-50 shadow-xl">
                  <img src={member.avatar} className="w-full h-full object-cover bg-slate-100" />
                </div>
                <div className={`absolute -bottom-2 -right-2 w-7 h-7 rounded-full border-4 border-white flex items-center justify-center shadow-lg ${member.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                  <i className={`fas ${member.status === 'active' ? 'fa-check' : 'fa-times'} text-[8px] text-white`}></i>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <span className={`text-[8px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest ${
                  member.role === 'diretor' ? 'bg-amber-100 text-amber-700' :
                  member.role === 'financeiro' ? 'bg-emerald-100 text-emerald-700' :
                  member.role === 'professor' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {roleLabels[member.role]}
                </span>
                <div className="flex flex-col items-end">
                   <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Acesso Rápido</span>
                   <div className="bg-red-950 text-amber-500 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] shadow-inner border border-white/10">
                      {member.name.substring(0, 3).toUpperCase()}
                   </div>
                </div>
              </div>
            </div>

            <div className="mb-6 relative z-10">
              <h4 className="text-base font-black text-red-950 leading-tight truncate italic uppercase">{member.name}</h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 truncate">{member.email}</p>
            </div>

            <div className="space-y-3 mb-8 relative z-10 flex-1">
              <div className="flex items-center gap-3 text-slate-500 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-emerald-600 shadow-sm">
                  <i className="fab fa-whatsapp text-[11px]"></i>
                </div>
                <span className="text-[11px] font-bold text-slate-700">{member.phone ? member.phone : '(Pendente)'}</span>
              </div>
            </div>

            <div className="flex gap-2 relative z-10 pt-4 border-t border-slate-50">
              <button 
                onClick={() => handleWhatsAppContact(member)}
                className="flex-[2] py-4 bg-red-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 group shadow-lg shadow-red-100"
              >
                <i className="fas fa-message text-[10px]"></i>
                Contatar
              </button>
              <button 
                onClick={() => openModal(member)}
                className="w-12 h-12 bg-slate-100 text-slate-500 rounded-2xl flex items-center justify-center hover:bg-red-800 hover:text-white transition-all shadow-sm"
              >
                <i className="fas fa-sliders text-xs"></i>
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in duration-500 flex flex-col md:flex-row max-h-[90vh] border-4 border-amber-500/20">
            <div className="flex-1 p-12 overflow-y-auto custom-scrollbar border-r border-slate-50">
              <div className="mb-10">
                <div className="flex items-center gap-4 mb-2">
                   <div className="w-12 h-12 bg-red-800 rounded-2xl flex items-center justify-center text-amber-500 shadow-xl">
                      <i className="fas fa-user-gear text-xl"></i>
                   </div>
                   <h3 className="text-2xl font-black text-red-900 uppercase tracking-tighter italic leading-none">
                     {editingMember ? 'Perfil Funcional' : 'Novo Colaborador'}
                   </h3>
                </div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] ml-16">O código de acesso será gerado automaticamente.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2 px-2">
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome Completo</label>
                       {formData.name && (
                         <div className="bg-amber-100 text-amber-800 px-3 py-1 rounded-lg text-[9px] font-black uppercase italic">
                           ID: {formData.name.substring(0, 3).toUpperCase()}
                         </div>
                       )}
                    </div>
                    <input 
                      required
                      className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-amber-500 focus:bg-white transition-all font-bold text-red-950 placeholder:text-slate-300"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder="Ex: Beatriz Albuquerque..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-2">E-mail</label>
                      <input 
                        required
                        type="email"
                        className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-amber-500 focus:bg-white transition-all font-bold text-red-950"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-2">Senha</label>
                      <div className="relative">
                        <input 
                          required={!editingMember}
                          type={showPassword ? "text" : "password"}
                          className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-amber-500 focus:bg-white transition-all font-bold text-red-950"
                          value={formData.password}
                          onChange={e => setFormData({...formData, password: e.target.value})}
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 hover:text-amber-600 transition-colors"
                        >
                          <i className={`fas ${showPassword ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-2">Função Principal</label>
                      <select 
                        className="w-full px-6 py-5 bg-red-900 text-white rounded-[2rem] outline-none focus:ring-4 focus:ring-amber-500 transition-all font-bold appearance-none cursor-pointer"
                        value={formData.role}
                        onChange={e => setFormData({...formData, role: e.target.value as Role})}
                      >
                        {Object.entries(roleLabels).map(([role, label]) => (
                          <option key={role} value={role} className="bg-white text-red-950">{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-2">WhatsApp</label>
                      <input 
                        className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-amber-500 transition-all font-bold text-red-950"
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex gap-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 font-black uppercase tracking-widest text-[10px] text-slate-400 border-2 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all">
                    Voltar
                  </button>
                  <button type="submit" className="flex-1 py-5 bg-amber-500 text-red-950 font-black uppercase tracking-widest text-[10px] rounded-[2rem] shadow-xl hover:bg-amber-600 transition-all">
                    {editingMember ? 'Atualizar Registro' : 'Efetivar Cadastro'}
                  </button>
                </div>
              </form>
            </div>

            <div className="w-full md:w-80 bg-red-50/50 p-10 flex flex-col items-center justify-center border-l border-red-100">
               <div className="bg-white p-8 rounded-[3rem] shadow-2xl border-4 border-amber-500/20 text-center space-y-4">
                  <div className="w-20 h-20 bg-red-900 rounded-2xl mx-auto flex items-center justify-center text-amber-500 text-3xl shadow-xl">
                    <i className="fas fa-key"></i>
                  </div>
                  <h4 className="font-black text-red-900 uppercase italic">Acesso Rápido</h4>
                  <div className="bg-red-950 text-amber-500 text-4xl p-6 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-inner border-2 border-amber-500/20">
                     {formData.name ? formData.name.substring(0, 3).toUpperCase() : '---'}
                  </div>
                  <p className="text-[9px] text-slate-400 font-black uppercase leading-relaxed tracking-widest">
                    Este código substitui o e-mail no momento do login para agilizar a operação.
                  </p>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffView;
