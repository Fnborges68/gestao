
import React, { useState } from 'react';
import { ChatSession, Message, View } from '../types';

interface Props {
  onNavigate: (view: View) => void;
}

const ChatView: React.FC<Props> = ({ onNavigate }) => {
  const [activeSessionId, setActiveSessionId] = useState<string | null>('1');
  const [isCalling, setIsCalling] = useState<'voice' | 'video' | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: '1', parentName: 'Maria Oliveira', studentName: 'Ana Oliveira', unread: true, lastMessage: 'Olá, gostaria de saber sobre a prova de amanhã.',
      messages: [{ id: '101', sender: 'parent', text: 'Bom dia!', timestamp: '09:00' }, { id: '102', sender: 'school', text: 'Bom dia, Maria! Como podemos ajudar?', timestamp: '09:05' }]
    }
  ]);

  const currentSession = sessions.find(s => s.id === activeSessionId);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !activeSessionId) return;
    const msg: Message = { id: Date.now().toString(), sender: 'school', text: newMessage, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: [...s.messages, msg], lastMessage: newMessage } : s));
    setNewMessage('');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex h-[600px] relative">
      <div className="w-80 border-r border-slate-100 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-50"><h3 className="font-black text-red-900 uppercase tracking-tighter italic">Comunicação</h3></div>
        <div className="flex-1 overflow-y-auto">
          {sessions.map(s => (
            <button key={s.id} onClick={() => setActiveSessionId(s.id)} className={`w-full p-4 flex gap-3 border-b border-slate-50 text-left transition-all ${activeSessionId === s.id ? 'bg-red-50' : 'hover:bg-slate-50'}`}>
              <div className="flex-1 overflow-hidden">
                <p className="font-black text-slate-800 text-sm italic">{s.parentName}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase truncate">{s.studentName}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-slate-50/50 relative">
        {currentSession ? (
          <>
            <div className="p-6 bg-white border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-black text-slate-800 italic leading-none">{currentSession.parentName}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Responsável • {currentSession.studentName}</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setShowInfo(!showInfo)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${showInfo ? 'bg-red-800 text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}><i className="fas fa-id-card"></i></button>
              </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {currentSession.messages.map(m => (
                <div key={m.id} className={`flex ${m.sender === 'school' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${m.sender === 'school' ? 'bg-red-800 text-white rounded-tr-none shadow-lg' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'}`}>
                    <p className="font-medium">{m.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100">
              <div className="flex gap-4 items-center bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Mensagem institucional..." className="flex-1 bg-transparent py-2 outline-none text-sm font-bold text-slate-700" />
                <button type="submit" className="w-10 h-10 bg-red-800 text-white rounded-xl flex items-center justify-center hover:bg-black transition-all"><i className="fas fa-paper-plane text-xs"></i></button>
              </div>
            </form>

            {showInfo && (
              <div className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-2xl border-l border-slate-100 z-40 p-8 animate-in slide-in-from-right">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-red-50 rounded-[2rem] mx-auto mb-4 flex items-center justify-center text-red-800"><i className="fas fa-user-graduate text-3xl"></i></div>
                  <h5 className="font-black text-red-900 italic uppercase">{currentSession.studentName}</h5>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Situação: Ativo</p>
                </div>
                <div className="space-y-4">
                   <button onClick={() => onNavigate('students')} className="w-full py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-red-800 hover:text-white transition-all">Ver Ficha Cadastral</button>
                   <button onClick={() => onNavigate('academic')} className="w-full py-4 bg-amber-50 border-2 border-amber-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-amber-600 hover:bg-amber-500 hover:text-white transition-all">Relatório Pedagógico</button>
                   <button onClick={() => onNavigate('finance')} className="w-full py-4 bg-red-50 border-2 border-red-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-red-600 hover:bg-red-700 hover:text-white transition-all">Extrato Financeiro</button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Selecione uma conversa</div>
        )}
      </div>
    </div>
  );
};

export default ChatView;
