
import React, { useMemo } from 'react';
import { Task, Goal, Transaction } from '../types';
import { 
  TrendingUp, 
  Activity,
  Target,
  Briefcase,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Props {
  tasks: Task[];
  goals: Goal[];
  transactions: Transaction[];
}

const Dashboard: React.FC<Props> = ({ tasks, goals, transactions }) => {
  const income = transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  const chartData = useMemo(() => {
    const dailyData: Record<string, { date: string; income: number; expense: number }> = {};
    
    // So'nggi 15 kunni saralash
    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sorted.forEach(t => {
      const d = new Date(t.date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
      if (!dailyData[d]) dailyData[d] = { date: d, income: 0, expense: 0 };
      if (t.type === 'income') dailyData[d].income += t.amount;
      else dailyData[d].expense += t.amount;
    });

    return Object.values(dailyData).slice(-10);
  }, [transactions]);

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard icon={<TrendingUp className="text-blue-500" />} title="Sof Balans" value={`${balance.toLocaleString()} so'm`} color="blue" trend="Jonli monitoring" />
        <GlassCard icon={<Activity className="text-emerald-500" />} title="Samaradorlik" value={`${tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0}%`} color="emerald" trend="Rejalar ijrosi" />
        <GlassCard icon={<Briefcase className="text-indigo-500" />} title="Vazifalar" value={tasks.filter(t => t.status !== 'done').length} color="indigo" trend="Kutilayotgan" />
        <GlassCard icon={<Target className="text-purple-500" />} title="Maqsadlar" value={goals.length} color="purple" trend="Faol" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass rounded-[2.5rem] p-8 card-hover">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Moliya Oqimi</h3>
              <p className="text-sm text-slate-400">Kirim (<span className="text-blue-500 font-bold">Ko'k</span>) va Chiqim (<span className="text-rose-500 font-bold">Qizil</span>) dinamikasi</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1 text-[10px] font-bold text-blue-500 uppercase"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Kirim</div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-rose-500 uppercase"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Chiqim</div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'}} 
                />
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  name="Kirim"
                  stroke="#3b82f6" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="expense" 
                  name="Chiqim"
                  stroke="#ef4444" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-[2.5rem] p-8 card-hover">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Maqsadlar Progressi</h3>
          <div className="space-y-6">
            {goals.length > 0 ? goals.map(goal => (
              <div key={goal.id} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="max-w-[70%]">
                    <p className="text-sm font-bold text-slate-700 truncate">{goal.title}</p>
                    <p className="text-[10px] text-slate-400 italic truncate">{goal.description || 'Izohsiz'}</p>
                  </div>
                  <span className="text-xs font-black text-indigo-600">{goal.progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${goal.progress}%` }} />
                </div>
              </div>
            )) : (
              <div className="text-center py-20 text-slate-300 italic">Hali maqsad qo'shilmagan</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const GlassCard = ({ icon, title, value, color, trend }: any) => (
  <div className="glass rounded-[2.5rem] p-8 card-hover group border-white/50">
    <div className="flex items-center gap-4 mb-4">
      <div className={`w-14 h-14 rounded-2xl bg-${color}-50 flex items-center justify-center transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-xl font-black text-slate-800">{value}</p>
      </div>
    </div>
    <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
      <div className={`w-2 h-2 rounded-full bg-${color}-500 animate-pulse`}></div>
      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{trend}</span>
    </div>
  </div>
);

export default Dashboard;
