
import React, { useState, useMemo, useEffect } from 'react';
import { View, Student, InventoryItem, Transaction, SchoolInfo, StaffMember, FinancialInsight } from './types';
import Sidebar from './components/Sidebar';
import DashboardView from './views/DashboardView';
import StudentsView from './views/StudentsView';
import AcademicView from './views/AcademicView';
import FinanceView from './views/FinanceView';
import InventoryView from './views/InventoryView';
import ChatView from './views/ChatView';
import StaffView from './views/StaffView';

// URL do novo logotipo oficial inicial
const OFFICIAL_LOGO_URL = "https://aistudio.google.com/app/v1/files/image-d0f50860-9d2a-42d7-99f4-1249b5c3938b";

const App: React.FC = () => {
  // Funções Auxiliares de Persistência
  const getSaved = <T,>(key: string, defaultValue: T): T => {
    const saved = localStorage.getItem(`shekinah_${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  };

  const [currentUser, setCurrentUser] = useState<StaffMember | null>(null);
  const [searchIniciais, setSearchIniciais] = useState('');
  const [selectedUserForLogin, setSelectedUserForLogin] = useState<StaffMember | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced');

  const [persistedFinancialInsight, setPersistedFinancialInsight] = useState<FinancialInsight | null>(null);
  const [persistedPedagogicalTip, setPersistedPedagogicalTip] = useState<string | null>(null);

  // Estados com Inicialização por Persistência
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(() => getSaved('schoolInfo', {
    name: 'Centro Educacional Shekinah',
    slogan: 'Excelência e Fé no Ensino',
    logoUrl: OFFICIAL_LOGO_URL, 
    address: 'Rua Nova da Estação, numero 112 E Bairro Lobato Cep.: 40483250',
    phone: '71 98636-2357 / 71 99418-0784',
    email: 'centroeducacional.shekinah@gmail.com'
  }));

  const [staff, setStaff] = useState<StaffMember[]>(() => getSaved('staff', [
    { id: 'staff-1', name: 'Francisco (Comprador)', email: 'francisco.compradorshekinah@gmail.com', role: 'comprador', password: '123', phone: '11912345678', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=250&h=250&auto=format&fit=crop', status: 'active' },
    { id: 'staff-2', name: 'Beatriz (Professora)', email: 'beatriz.professorashekinah@gmail.com', role: 'professor', password: '123', phone: '11987654321', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=250&h=250&auto=format&fit=crop', status: 'active' },
    { id: 'staff-3', name: 'Dalmair (Diretora)', email: 'dalmair.diretorashekinah@gmail.com', role: 'diretor', password: '123', phone: '11999990000', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=250&h=250&auto=format&fit=crop', status: 'active' }
  ]));

  const [students, setStudents] = useState<Student[]>(() => getSaved('students', [
    { id: '1', name: 'Ana Oliveira', enrollment: '2025001', class: '9º Ano A', parentName: 'Maria Oliveira', whatsapp: '11999998888', status: 'active', tuitionStatus: 'paid', tuitionAmount: 850.00, dueDate: '10/01/2025', birthDate: '2010-05-15', grades: { 'Matemática': 8.5, 'Português': 7.0 }, observations: 'Aluna dedicada, foco em esportes.' }
  ]));

  const [inventory, setInventory] = useState<InventoryItem[]>(() => getSaved('inventory', [{ id: 'inv-1', name: 'Projetor Epson X41', category: 'Eletrônicos', quantity: 4, minQuantity: 2, unitPrice: 2800.00 }]));
  const [finance, setFinance] = useState<Transaction[]>(() => getSaved('finance', [{ id: 't-1', description: 'Mensalidade Ana Oliveira', amount: 850.00, type: 'income', date: '2025-01-01', status: 'confirmed' }]));

  // Efeito de Persistência Automática (Auto-Save)
  useEffect(() => {
    setSyncStatus('syncing');
    const timer = setTimeout(() => {
      localStorage.setItem('shekinah_schoolInfo', JSON.stringify(schoolInfo));
      localStorage.setItem('shekinah_staff', JSON.stringify(staff));
      localStorage.setItem('shekinah_students', JSON.stringify(students));
      localStorage.setItem('shekinah_inventory', JSON.stringify(inventory));
      localStorage.setItem('shekinah_finance', JSON.stringify(finance));
      setSyncStatus('synced');
    }, 500); // Debounce de 500ms para performance
    return () => clearTimeout(timer);
  }, [schoolInfo, staff, students, inventory, finance]);

  // Efeito para Multi-Tab Sync (Sincronização entre abas)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key?.startsWith('shekinah_')) {
        const key = e.key.replace('shekinah_', '');
        const newVal = e.newValue ? JSON.parse(e.newValue) : null;
        if (!newVal) return;
        
        switch(key) {
          case 'schoolInfo': setSchoolInfo(newVal); break;
          case 'staff': setStaff(newVal); break;
          case 'students': setStudents(newVal); break;
          case 'inventory': setInventory(newVal); break;
          case 'finance': setFinance(newVal); break;
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const matchedUsers = useMemo(() => {
    if (searchIniciais.length < 1) return [];
    return staff.filter(s => s.name.substring(0, 3).toLowerCase() === searchIniciais.toLowerCase());
  }, [searchIniciais, staff]);

  const handleFinalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUserForLogin && selectedUserForLogin.password === passwordInput) {
      setCurrentUser(selectedUserForLogin);
      setCurrentView(selectedUserForLogin.role === 'comprador' ? 'inventory' : selectedUserForLogin.role === 'professor' ? 'students' : 'dashboard');
      resetLoginStates();
    } else {
      setLoginError('Senha incorreta para este perfil.');
    }
  };

  const resetLoginStates = () => {
    setSearchIniciais('');
    setSelectedUserForLogin(null);
    setPasswordInput('');
    setLoginError('');
  };

  const handleLogout = () => { 
    setCurrentUser(null); 
    resetLoginStates();
    setPersistedFinancialInsight(null);
    setPersistedPedagogicalTip(null);
  };

  const updateSchoolLogo = (newLogoUrl: string) => {
    setSchoolInfo(prev => ({ ...prev, logoUrl: newLogoUrl }));
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView students={students} finance={finance} inventory={inventory} onNavigate={setCurrentView} schoolInfo={schoolInfo} persistedTip={persistedPedagogicalTip} setPersistedTip={setPersistedPedagogicalTip} onUpdateLogo={updateSchoolLogo} />;
      case 'students': return <StudentsView students={students} onAdd={(s) => setStudents([...students, s])} onUpdate={(s) => setStudents(students.map(x => x.id === s.id ? s : x))} onDelete={(id) => setStudents(prev => prev.filter(x => x.id !== id))} onNavigate={setCurrentView} />;
      case 'academic': return <AcademicView onNavigate={setCurrentView} logoUrl={schoolInfo.logoUrl} schoolInfo={schoolInfo} />;
      case 'finance': return <FinanceView transactions={finance} students={students} onAddTransaction={(t) => setFinance([t, ...finance])} onNavigate={setCurrentView} persistedInsight={persistedFinancialInsight} setPersistedInsight={setPersistedFinancialInsight} />;
      case 'inventory': return <InventoryView items={inventory} onUpdateQuantity={(id, q) => setInventory(inventory.map(x => x.id === id ? {...x, quantity: q} : x))} onAddItem={(i) => setInventory([...inventory, i])} onUpdateItem={(i) => setInventory(inventory.map(x => x.id === i.id ? i : x))} onDeleteItem={(id) => setInventory(inventory.filter(x => x.id !== id))} onNavigate={setCurrentView} />;
      case 'chat': return <ChatView onNavigate={setCurrentView} />;
      case 'staff': return <StaffView staff={staff} onAdd={(m) => setStaff([...staff, m])} onUpdate={(m) => setStaff(staff.map(x => x.id === m.id ? m : x))} onDelete={(id) => setStaff(staff.filter(x => x.id !== id))} onNavigate={setCurrentView} />;
      default: return <DashboardView students={students} finance={finance} inventory={inventory} onNavigate={setCurrentView} schoolInfo={schoolInfo} persistedTip={persistedPedagogicalTip} setPersistedTip={setPersistedPedagogicalTip} onUpdateLogo={updateSchoolLogo} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-['Inter']">
      {currentUser && (
        <>
          <Sidebar currentView={currentView} setView={setCurrentView} schoolInfo={schoolInfo} user={currentUser} />
          {/* Indicador de Sincronização Automática */}
          <div className="fixed bottom-6 right-6 z-[200] no-print">
            <div className={`px-4 py-2 rounded-full border shadow-lg flex items-center gap-2 transition-all duration-500 ${syncStatus === 'synced' ? 'bg-white border-slate-100' : 'bg-amber-50 border-amber-200'}`}>
              <div className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-amber-500 animate-pulse'}`}></div>
              <span className={`text-[9px] font-black uppercase tracking-widest ${syncStatus === 'synced' ? 'text-slate-400' : 'text-amber-700'}`}>
                {syncStatus === 'synced' ? 'Sistema Sincronizado' : 'Salvando Alterações...'}
              </span>
            </div>
          </div>
        </>
      )}
      
      {!currentUser ? (
        <div className="min-h-screen w-full bg-gradient-to-br from-[#2a0505] via-red-900 to-[#2a0505] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border-4 border-amber-500/20 relative animate-in fade-in zoom-in duration-700">
            <div className="bg-red-800 p-12 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              <div className="w-32 h-32 bg-white rounded-full p-1 border-4 border-amber-500 shadow-2xl overflow-hidden flex items-center justify-center mx-auto mb-6 relative z-10 ring-4 ring-white/10">
                <img src={schoolInfo.logoUrl} className="w-full h-full object-contain" alt="Logo Shekinah" />
              </div>
              <h1 className="text-2xl font-black text-white uppercase italic leading-none tracking-tighter relative z-10">{schoolInfo.name}</h1>
              <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.4em] mt-4 relative z-10 italic">Portal de Acesso por Iniciais</p>
            </div>
            
            <div className="p-12">
              {!selectedUserForLogin ? (
                <div className="space-y-8">
                  <div className="text-center">
                    <h2 className="text-xl font-black text-red-950 uppercase italic tracking-tighter">Quem está acessando?</h2>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-2">Digite as 3 primeiras letras do seu nome</p>
                  </div>
                  <div className="relative">
                    <input 
                      autoFocus
                      type="text" 
                      maxLength={3}
                      placeholder="Ex: FRA" 
                      className="w-full px-8 py-6 bg-slate-50 border-4 border-slate-100 rounded-[2rem] outline-none focus:border-amber-500 font-black text-4xl text-center uppercase tracking-[0.5em] transition-all placeholder:text-slate-200 text-red-900 shadow-inner" 
                      value={searchIniciais} 
                      onChange={e => {
                        setSearchIniciais(e.target.value);
                        setLoginError('');
                      }} 
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[120px]">
                    {matchedUsers.map(user => (
                      <button 
                        key={user.id}
                        onClick={() => setSelectedUserForLogin(user)}
                        className="bg-white border-2 border-slate-100 p-4 rounded-[2rem] flex items-center gap-4 hover:border-amber-500 hover:bg-amber-50 transition-all text-left group shadow-sm"
                      >
                        <img src={user.avatar} className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-100 group-hover:border-amber-500" alt={user.name} />
                        <div className="overflow-hidden">
                          <p className="font-black text-red-900 text-xs uppercase italic truncate">{user.name.split(' ')[0]}</p>
                          <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">{user.role}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-8 animate-in slide-in-from-right duration-500">
                  <div className="flex items-center gap-6 bg-red-50 p-6 rounded-[2.5rem] border-2 border-red-100 relative group">
                    <button onClick={() => setSelectedUserForLogin(null)} className="absolute -top-3 -left-3 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-red-800 border border-red-100"><i className="fas fa-arrow-left"></i></button>
                    <img src={selectedUserForLogin.avatar} className="w-20 h-20 rounded-[2rem] object-cover border-4 border-white shadow-xl" alt={selectedUserForLogin.name} />
                    <div>
                      <h3 className="text-2xl font-black text-red-950 uppercase italic tracking-tighter leading-none">{selectedUserForLogin.name.split(' ')[0]}</h3>
                    </div>
                  </div>
                  <form onSubmit={handleFinalLogin} className="space-y-6">
                    <div className="space-y-2">
                      <input 
                        autoFocus
                        type="password" 
                        className="w-full px-8 py-6 bg-slate-50 border-4 border-slate-100 rounded-[2rem] outline-none focus:border-red-800 font-bold text-xl transition-all shadow-inner" 
                        value={passwordInput} 
                        onChange={e => setPasswordInput(e.target.value)} 
                        placeholder="Sua senha..."
                      />
                    </div>
                    {loginError && <p className="text-red-600 text-[10px] font-black uppercase text-center">{loginError}</p>}
                    <button type="submit" className="w-full py-6 bg-red-800 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.2em] shadow-2xl hover:bg-black transition-all">Desbloquear Sistema</button>
                  </form>
                </div>
              )}
            </div>
            <div className="bg-slate-50 p-6 text-center border-t border-slate-100">
               <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                 Banco de dados local protegido • Versão 2025.01
               </p>
            </div>
          </div>
        </div>
      ) : (
        <main className="flex-1 ml-64 p-8 bg-[#fcfcfc]">
          <header className="mb-8 flex justify-between items-center no-print bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
               <div className="w-2 h-8 bg-red-800 rounded-full"></div>
               <h2 className="text-2xl font-black text-red-950 uppercase tracking-tighter italic leading-none">{currentView.toUpperCase()}</h2>
            </div>
            <button onClick={handleLogout} className="w-12 h-12 rounded-2xl bg-red-50 text-red-800 hover:bg-red-800 hover:text-white transition-all shadow-sm flex items-center justify-center"><i className="fas fa-power-off"></i></button>
          </header>
          <div className="animate-in fade-in slide-in-from-bottom duration-700">
            {renderView()}
          </div>
        </main>
      )}
    </div>
  );
};

export default App;
