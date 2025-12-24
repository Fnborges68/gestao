
import React, { useState } from 'react';
import { View, SchoolInfo, StaffMember } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  schoolInfo: SchoolInfo;
  user: StaffMember;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, schoolInfo, user }) => {
  const [imgError, setImgError] = useState(false);

  const allMenuItems = [
    { id: 'dashboard', icon: 'fa-table-columns', label: 'Painel Geral', roles: ['diretor'] },
    { id: 'students', icon: 'fa-user-graduate', label: 'Alunos', roles: ['diretor', 'professor', 'auxiliar'] },
    { id: 'academic', icon: 'fa-book-open-reader', label: 'Pedagógico', roles: ['diretor', 'professor'] },
    { id: 'finance', icon: 'fa-file-invoice-dollar', label: 'Financeiro', roles: ['diretor', 'financeiro'] },
    { id: 'inventory', icon: 'fa-boxes-stacked', label: 'Suprimentos', roles: ['diretor', 'comprador'] },
    { id: 'chat', icon: 'fa-comment-dots', label: 'Comunicação', roles: ['diretor', 'auxiliar'] },
    { id: 'staff', icon: 'fa-id-card-clip', label: 'Equipe', roles: ['diretor'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="w-64 bg-[#8b1a1a] text-white flex flex-col h-screen fixed left-0 top-0 z-50 shadow-2xl border-r-4 border-amber-500/10 no-print">
      <div className="p-8 flex flex-col items-center gap-4 border-b border-white/10 bg-gradient-to-b from-black/20 to-transparent">
        <div className="relative group">
          <div className="absolute -inset-4 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition duration-1000 animate-pulse"></div>
          <div className="relative w-28 h-28 bg-white rounded-full p-2 border-2 border-amber-500/50 shadow-2xl overflow-hidden flex items-center justify-center transition-transform group-hover:scale-105 duration-500">
            {schoolInfo.logoUrl && !imgError ? (
              <img 
                src={schoolInfo.logoUrl} 
                alt="Brasão Oficial Shekinah" 
                className="w-full h-full object-contain" 
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-white text-amber-500">
                <i className="fas fa-shield-halved text-4xl"></i>
              </div>
            )}
          </div>
        </div>
        <div className="text-center mt-2">
          <h1 className="text-[11px] font-black tracking-[0.2em] leading-tight uppercase text-white mb-1">
             CENTRO EDUCACIONAL
          </h1>
          <span className="text-amber-500 font-black text-sm tracking-tighter block uppercase">S h e k i n a h</span>
          <p className="text-[8px] text-white/50 font-bold uppercase tracking-[0.3em] mt-3 italic">{schoolInfo.slogan}</p>
        </div>
      </div>
      
      <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as View)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group ${
              currentView === item.id 
              ? 'bg-amber-500 text-[#8b1a1a] shadow-[0_10px_20px_rgba(245,158,11,0.3)] translate-x-2 font-bold' 
              : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${currentView === item.id ? 'bg-white/20' : 'bg-black/20 group-hover:bg-black/30'}`}>
              <i className={`fas ${item.icon} text-xs`}></i>
            </div>
            <span className="font-black uppercase tracking-widest text-[10px]">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6">
        <div className="flex items-center gap-3 bg-black/20 p-4 rounded-3xl border border-white/5 backdrop-blur-md">
          <div className="relative">
            <img src={user.avatar} className="rounded-2xl border-2 border-amber-500/30 w-10 h-10 object-cover shadow-md" alt="User" />
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-[#8b1a1a] rounded-full shadow-lg"></span>
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] font-black truncate uppercase tracking-tight text-white">{user.name.split(' ')[0]}</p>
            <p className="text-[8px] text-amber-500/80 font-black uppercase tracking-tighter opacity-80 italic">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
