
import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Savings } from '../types';
import { PiggyBank, Plus, Target, Trash2, TrendingUp } from 'lucide-react';

interface Props {
  savings: Savings[];
  transactions: any[];
  user: any;
}

const SavingsComp: React.FC<Props> = ({ savings, user }) => {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');

  const addSaving = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !target) return;
    await addDoc(collection(db, "savings"), {
      userId: user.uid,
      title,
      targetAmount: parseFloat(target),
      currentAmount: 0,
      color: '#' + Math.floor(Math.random()*16777215).toString(16)
    });
    setTitle(''); setTarget('');
  };

  const updateAmount = async (id: string, current: number, delta: number) => {
    await updateDoc(doc(db, "savings", id), { currentAmount: Math.max(0, current + delta) });
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800">Pul Jamg'armalari</h2>
          <p className="text-slate-400 font-bold">Maqsadlaringiz uchun mablag' yig'ish tizimi</p>
        </div>
        <PiggyBank className="w-12 h-12 text-pink-500 opacity-20 hidden md:block" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="glass rounded-[2.5rem] p-8 border-dashed border-2 border-indigo-200 flex flex-col justify-center items-center text-center">
          <form onSubmit={addSaving} className="w-full space-y-4">
            <h4 className="font-bold text-slate-700">Yangi maqsad yaratish</h4>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold" placeholder="Nomlash (masalan: Mashina uchun)" />
            <input type="number" value={target} onChange={e => setTarget(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold" placeholder="Maqsad miqdori (UZS)" />
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold">Jamg'armani boshlash</button>
          </form>
        </div>

        {savings.map(s => (
          <div key={s.id} className="glass rounded-[2.5rem] p-8 card-hover relative group">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{backgroundColor: s.color}}>
                <Target size={24} />
              </div>
              <button onClick={() => deleteDoc(doc(db, "savings", s.id))} className="p-2 text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={18} />
              </button>
            </div>
            <h4 className="text-xl font-black text-slate-800 mb-2">{s.title}</h4>
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">To'plandi</p>
                <p className="text-lg font-black text-emerald-500">{s.currentAmount.toLocaleString()} <span className="text-[10px]">UZS</span></p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Maqsad</p>
                <p className="text-sm font-bold text-slate-700">{s.targetAmount.toLocaleString()} <span className="text-[10px]">UZS</span></p>
              </div>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 mb-6">
              <div className="h-full rounded-full transition-all duration-1000" style={{width: `${Math.min(100, (s.currentAmount/s.targetAmount)*100)}%`, backgroundColor: s.color}}></div>
            </div>
            <div className="flex gap-2 pt-4 border-t border-slate-50">
              <button onClick={() => updateAmount(s.id, s.currentAmount, -100000)} className="flex-1 py-2 bg-slate-50 text-slate-400 rounded-xl text-xs font-bold">-100k</button>
              <button onClick={() => updateAmount(s.id, s.currentAmount, 100000)} className="flex-1 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold">+100k</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavingsComp;
