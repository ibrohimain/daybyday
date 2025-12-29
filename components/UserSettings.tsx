
import React from 'react';
import { Task, Transaction } from '../types';
import { User, Activity, PieChart as PieIcon, CreditCard, Shield } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  user: any;
  tasks: Task[];
  transactions: Transaction[];
}

const UserSettings: React.FC<Props> = ({ user, tasks, transactions }) => {
  const taskStats = [
    { name: 'Bajarildi', value: tasks.filter(t => t.status === 'done').length },
    { name: 'Kutilmoqda', value: tasks.filter(t => t.status !== 'done').length }
  ];

  const COLORS = ['#10b981', '#6366f1'];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="glass rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-10">
        <div className="relative">
          <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl">
            <img src={user.photoURL} className="w-full h-full object-cover" alt="Profile" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-indigo-600 p-3 rounded-2xl text-white shadow-xl">
            <Shield size={20} />
          </div>
        </div>
        <div className="text-center md:text-left">
          <h2 className="text-3xl font-black text-slate-800">{user.displayName}</h2>
          <p className="text-slate-400 font-bold mb-4">{user.email}</p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <span className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-widest">Premium A'zo</span>
            <span className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest">ID: {user.uid.slice(0, 8)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass rounded-[2.5rem] p-8">
          <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
            <Activity className="text-indigo-600" /> Vazifalar statistikasi
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={taskStats} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {taskStats.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-10 pt-4">
            {taskStats.map((s, i) => (
              <div key={s.name} className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.name}</p>
                <p className="text-xl font-black text-slate-800">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-[2.5rem] p-8 space-y-6">
          <h3 className="text-xl font-black text-slate-800 mb-2 flex items-center gap-3">
            <CreditCard className="text-blue-600" /> Hisob sozlamalari
          </h3>
          <div className="space-y-4">
            <button className="w-full text-left p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
              <p className="text-sm font-black text-slate-700">Bildirishnomalar</p>
              <p className="text-[10px] font-bold text-slate-400">Push-bildirishnomalarni boshqarish</p>
            </button>
            <button className="w-full text-left p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
              <p className="text-sm font-black text-slate-700">Xavfsizlik</p>
              <p className="text-[10px] font-bold text-slate-400">Ikki bosqichli autentifikatsiya</p>
            </button>
            <button className="w-full text-left p-4 bg-rose-50 rounded-2xl hover:bg-rose-100 transition-colors">
              <p className="text-sm font-black text-rose-600">Hisobni o'chirish</p>
              <p className="text-[10px] font-bold text-rose-400">Barcha ma'lumotlar qaytarilmas o'chadi</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;
