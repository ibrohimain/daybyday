
import React, { useState, useMemo } from 'react';
import { db } from '../firebase';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { Transaction } from '../types';
import { Wallet, TrendingUp, TrendingDown, Trash2, ShoppingBag, Zap, MoreHorizontal, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  user: any;
}

const Finance: React.FC<Props> = ({ transactions, user }) => {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [cat, setCat] = useState('Ovqat');
  const [desc, setDesc] = useState('');

  const { income, expense, balance } = useMemo(() => {
    const i = transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const e = transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    return { income: i, expense: e, balance: i - e };
  }, [transactions]);

  const addTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    await addDoc(collection(db, "transactions"), {
      userId: user.uid,
      amount: parseFloat(amount),
      type,
      category: cat,
      description: desc || cat,
      date: new Date().toISOString(),
    });
    setAmount(''); setDesc('');
  };

  const categories = ['Maosh', 'Ovqat', 'Transport', 'O\'yin', 'Uy', 'Sog\'liq', 'Boshqa'];

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-12">
              <div>
                <p className="text-sm font-bold opacity-70 uppercase tracking-widest mb-1">Hamyon balansi</p>
                <h2 className="text-5xl font-extrabold">{balance.toLocaleString()} <span className="text-xl opacity-60">UZS</span></h2>
              </div>
              <Wallet className="w-12 h-12 opacity-30" />
            </div>
            <div className="flex gap-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <ArrowUpRight className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold opacity-60 uppercase">Kirim</p>
                  <p className="text-lg font-bold">+{income.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <ArrowDownLeft className="text-rose-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold opacity-60 uppercase">Chiqim</p>
                  <p className="text-lg font-bold">-{expense.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="glass rounded-[2.5rem] p-8">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Zap className="text-indigo-500" /> Yangi Amal
          </h3>
          <form onSubmit={addTx} className="space-y-4">
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold" placeholder="0.00 UZS" />
            <div className="grid grid-cols-2 gap-4">
              <select value={type} onChange={e => setType(e.target.value as any)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold">
                <option value="expense">Chiqim</option>
                <option value="income">Kirim</option>
              </select>
              <select value={cat} onChange={e => setCat(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <input type="text" value={desc} onChange={e => setDesc(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold text-sm" placeholder="Tavsif (ixtiyoriy)..." />
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg">Kiritish</button>
          </form>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="p-8 border-b border-white/40 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-800">Tranzaksiyalar tarixi</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4 text-left">Turi</th>
                <th className="px-8 py-4 text-left">Kategoriya</th>
                <th className="px-8 py-4 text-left">Sana</th>
                <th className="px-8 py-4 text-right">Miqdor</th>
                <th className="px-8 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(tx => (
                <tr key={tx.id} className="hover:bg-white/40 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}>
                        {tx.type === 'income' ? <TrendingUp size={18} /> : <ShoppingBag size={18} />}
                      </div>
                      <span className="font-bold text-slate-700">{tx.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-500 uppercase">{tx.category}</span>
                  </td>
                  <td className="px-8 py-5 text-sm font-semibold text-slate-400">
                    {new Date(tx.date).toLocaleDateString('uz-UZ')}
                  </td>
                  <td className={`px-8 py-5 text-right font-black text-lg ${tx.type === 'income' ? 'text-emerald-500' : 'text-slate-800'}`}>
                    {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()}
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button onClick={() => deleteDoc(doc(db, "transactions", tx.id))} className="text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Finance;
