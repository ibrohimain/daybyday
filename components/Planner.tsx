
import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Task, TaskStatus, Priority, SubTask } from '../types';
import { Plus, Check, Trash2, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  tasks: Task[];
  user: any;
}

const Planner: React.FC<Props> = ({ tasks, user }) => {
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newCategory, setNewCategory] = useState('Shaxsiy');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [subTaskInput, setSubTaskInput] = useState('');

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addDoc(collection(db, "tasks"), {
      userId: user.uid,
      title: newTitle,
      category: newCategory,
      status: TaskStatus.TODO,
      priority: newPriority,
      date: newDate,
      createdAt: Date.now(),
      subTasks: []
    });
    setNewTitle('');
  };

  const toggleTask = async (task: Task) => {
    const nextStatus = task.status === 'done' ? TaskStatus.TODO : TaskStatus.DONE;
    await updateDoc(doc(db, "tasks", task.id), { status: nextStatus });
  };

  const deleteTask = async (id: string) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const addSubTask = async (task: Task) => {
    if (!subTaskInput.trim()) return;
    const newSub: SubTask = { id: Date.now().toString(), title: subTaskInput, completed: false };
    await updateDoc(doc(db, "tasks", task.id), { subTasks: [...task.subTasks, newSub] });
    setSubTaskInput('');
  };

  const toggleSub = async (task: Task, subId: string) => {
    const updated = task.subTasks.map(s => s.id === subId ? { ...s, completed: !s.completed } : s);
    await updateDoc(doc(db, "tasks", task.id), { subTasks: updated });
  };

  const categories = ['Dasturlash', 'Shaxsiy', 'Ish', 'O\'qish', 'Sog\'liq'];

  // Vazifalarni sanaga ko'ra saralash
  const sortedTasks = [...tasks].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
      <div className="w-full lg:w-80 flex-shrink-0">
        <div className="glass rounded-[2.5rem] p-8 sticky top-28">
          <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-500" /> Yangi Reja
          </h3>
          <form onSubmit={addTask} className="space-y-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Vazifa nomi</p>
              <input 
                type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 focus:ring-2 ring-indigo-500"
                placeholder="Vazifa..."
              />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sana</p>
              <input 
                type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 focus:ring-2 ring-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kategoriya</p>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button key={cat} type="button" onClick={() => setNewCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${newCategory === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-[1.5rem] font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4">Vazifa yaratish</button>
          </form>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {sortedTasks.map(task => (
          <div key={task.id} className={`glass rounded-[2rem] p-6 transition-all ${task.status === 'done' ? 'opacity-60' : ''}`}>
            <div className="flex items-center gap-4">
              <button onClick={() => toggleTask(task)} className={`w-8 h-8 rounded-2xl flex items-center justify-center border-2 ${task.status === 'done' ? 'bg-emerald-500 border-emerald-500' : 'border-slate-200'}`}>
                {task.status === 'done' && <Check className="w-5 h-5 text-white" />}
              </button>
              <div className="flex-1">
                <h4 className={`font-bold text-lg ${task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</h4>
                <div className="flex items-center gap-3">
                   <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{task.category}</p>
                   <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                     <Calendar className="w-3 h-3" /> {new Date(task.date).toLocaleDateString('uz-UZ')}
                   </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setExpandedId(expandedId === task.id ? null : task.id)} className="p-2 text-slate-400 hover:text-indigo-600">
                  {expandedId === task.id ? <ChevronUp /> : <ChevronDown />}
                </button>
                <button onClick={() => deleteTask(task.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {expandedId === task.id && (
              <div className="mt-6 pt-6 border-t border-slate-100 space-y-4 animate-up">
                <div className="space-y-2">
                  {task.subTasks.map(sub => (
                    <div key={sub.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <input type="checkbox" checked={sub.completed} onChange={() => toggleSub(task, sub.id)} className="w-4 h-4 accent-indigo-600" />
                      <span className={`text-sm font-semibold ${sub.completed ? 'line-through text-slate-400' : 'text-slate-600'}`}>{sub.title}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" value={subTaskInput} onChange={e => setSubTaskInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && addSubTask(task)}
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold" placeholder="Ichki qadam qo'shish..."
                  />
                  <button onClick={() => addSubTask(task)} className="p-2 bg-indigo-600 text-white rounded-xl"><Plus size={16} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
        {sortedTasks.length === 0 && (
          <div className="text-center py-20 bg-white/30 rounded-[2rem] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-bold">Hali rejalaringiz yo'q. Yangi reja qo'shing!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Planner;
