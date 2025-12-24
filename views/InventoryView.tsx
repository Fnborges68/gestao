
import React, { useState } from 'react';
import { InventoryItem, View } from '../types';

interface Props {
  items: InventoryItem[];
  onUpdateQuantity: (id: string, newQty: number) => void;
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onNavigate: (view: View) => void;
}

const InventoryView: React.FC<Props> = ({ items, onUpdateQuantity, onAddItem, onUpdateItem, onDeleteItem, onNavigate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({ name: '', category: 'Suprimentos', quantity: '', minQuantity: '10', unitPrice: '' });

  const openModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({ name: item.name, category: item.category, quantity: item.quantity.toString(), minQuantity: item.minQuantity.toString(), unitPrice: item.unitPrice.toString() });
    } else {
      setEditingItem(null);
      setFormData({ name: '', category: 'Suprimentos', quantity: '', minQuantity: '10', unitPrice: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemData: InventoryItem = { id: editingItem ? editingItem.id : Date.now().toString(), name: formData.name, category: formData.category, quantity: parseInt(formData.quantity), minQuantity: parseInt(formData.minQuantity) || 10, unitPrice: parseFloat(formData.unitPrice) || 0 };
    if (editingItem) onUpdateItem(itemData); else onAddItem(itemData);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 w-full">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
             <div>
                <h4 className="text-slate-400 text-[10px] font-bold uppercase mb-1">Patrimônio Institucional</h4>
                <p className="text-xl font-bold text-slate-800">R$ {items.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0).toLocaleString('pt-BR')}</p>
             </div>
             <button onClick={() => onNavigate('finance')} className="bg-red-50 text-red-700 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-700 hover:text-white transition-all">Relatório Financeiro</button>
          </div>
          <div className="bg-red-50 p-4 rounded-2xl shadow-sm border border-red-100 flex justify-between items-center">
             <div>
                <h4 className="text-red-600 text-[10px] font-bold uppercase mb-1">Reposição Crítica</h4>
                <p className="text-xl font-bold text-red-600">{items.filter(i => i.quantity <= i.minQuantity).length} Itens</p>
             </div>
             <button onClick={() => onNavigate('finance')} className="bg-red-600 text-white px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-black transition-all">Lançar Compra</button>
          </div>
        </div>
        <button onClick={() => openModal()} className="bg-red-800 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-red-950 shadow-lg transition-all w-full xl:w-auto justify-center">
          <i className="fas fa-plus"></i> Novo Patrimônio
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Patrimônio</th>
              <th className="px-6 py-4">Saldo</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-red-50/20 transition-colors">
                <td className="px-6 py-4">
                  <span className="font-bold text-slate-700 block text-sm italic">{item.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">{item.category}</span>
                </td>
                <td className="px-6 py-4 font-black text-sm text-slate-700">{item.quantity} un.</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => openModal(item)} className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 hover:bg-red-800 hover:text-white transition-all"><i className="fas fa-edit text-xs"></i></button>
                  <button onClick={() => onDeleteItem(item.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"><i className="fas fa-trash text-xs"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden border-4 border-amber-500/20">
            <div className="bg-red-800 p-8 text-white flex justify-between items-center">
              <h3 className="text-xl font-black uppercase italic">Registro de Patrimônio</h3>
              <button onClick={() => setIsModalOpen(false)}><i className="fas fa-times"></i></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-4">
              <input required className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Descrição" />
              <input type="number" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none font-bold" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} placeholder="Quantidade" />
              <button type="submit" className="w-full py-4 bg-red-800 text-white font-black uppercase text-[10px] rounded-2xl shadow-xl">Salvar Patrimônio</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
