
import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Goal } from '../types';
import { Target, Plus, Trophy, Calendar, Trash2, Info } from 'lucide-react';

interface Props {
  goals: Goal[];
  user: any;
}

const Goals: React.FC<Props> = ({ goals, user }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCat, setNewCat] = useState('Shaxsiy');

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    await addDoc(collection(db, "goals"), {
      userId: user.uid,
      title: newTitle,
      description: newDesc,
      targetDate: newDate,
      progress: 0,
      category: newCat
    });
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  const updateProgress = async (id: string, current: number, delta: number) => {
    await updateDoc(doc(db, "goals", id), { progress: Math.min(100, Math.max(0, current + delta)) });
  };

  const deleteGoal = async (id: string) => {
    if (window.confirm("Haqiqatan ham ushbu maqsadni o'chirib tashlamoqchimisiz?")) {
      await deleteDoc(doc(db, "goals", id));
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Strategik Maqsadlar</h2>
          <p className="text-slate-400 font-medium">Hayotingizdagi muhim marralarni belgilang va izohlab boring</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white font-bold px-8 py-4 rounded-[1.5rem] shadow-xl shadow-indigo-200 hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Yangi Maqsad
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {goals.map(goal => (
          <div key={goal.id} className="glass rounded-[2.5rem] p-8 card-hover flex flex-col relative group">
            <div className="flex justify-between items-start mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${goal.progress === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                {goal.progress === 100 ? <Trophy className="w-7 h-7" /> : <Target className="w-7 h-7" />}
              </div>
              <button 
                onClick={() => deleteGoal(goal.id)} 
                className="p-2 text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity bg-white/50 rounded-xl"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <h4 className="text-xl font-extrabold text-slate-800 mb-2 truncate">{goal.title}</h4>
            
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest">{goal.category}</span>
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> {goal.targetDate || 'Muddatsiz'}</span>
            </div>

            <div className="p-3 bg-slate-50/50 rounded-2xl mb-6 min-h-[60px]">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Info size={10} /> Izoh/Holat</p>
              <p className="text-xs font-semibold text-slate-600 line-clamp-2 italic">{goal.description || 'Hozircha izoh kiritilmagan...'}</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-slate-500">Progress</span>
                <span className="text-2xl font-black text-indigo-600">{goal.progress}%</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full p-1 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${goal.progress === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600'}`} 
                  style={{ width: `${goal.progress}%` }} 
                />
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progressni boshqarish</p>
              <div className="flex gap-2">
                <button onClick={() => updateProgress(goal.id, goal.progress, -10)} className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 text-slate-600 transition-all font-bold text-lg"> - </button>
                <button onClick={() => updateProgress(goal.id, goal.progress, 10)} className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center hover:bg-indigo-700 text-white transition-all font-bold text-lg"> + </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl animate-up">
            <h3 className="text-3xl font-extrabold text-slate-800 mb-8 tracking-tight">Yangi Maqsad Qo'shish</h3>
            <form onSubmit={addGoal} className="space-y-5">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Maqsad nomi</p>
                <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold" placeholder="Masalan: Ingliz tilini o'rganish" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Izoh yoki holat (Deskriptsiya)</p>
                <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold min-h-[100px]" placeholder="Maqsadingiz haqida batafsil ma'lumot..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kategoriya</p>
                  <select value={newCat} onChange={e => setNewCat(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold">
                    <option>Shaxsiy</option>
                    <option>O'qish</option>
                    <option>Karyera</option>
                    <option>Sog'liq</option>
                  </select>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Muddati (ixtiyoriy)</p>
                  <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold" />
                </div>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-colors">Bekor qilish</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
