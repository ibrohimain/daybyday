
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Target, 
  Wallet, 
  PiggyBank,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Zap,
  ShieldCheck,
  User,
  Mail,
  Lock,
  ArrowRight,
  UserPlus
} from 'lucide-react';
import { auth, db } from './firebase';
import { 
  onAuthStateChanged, 
  signOut, 
  User as FirebaseUser, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Task, Goal, Transaction, Savings } from './types';

import Dashboard from './components/Dashboard';
import Planner from './components/Planner';
import Goals from './components/Goals';
import Finance from './components/Finance';
import SavingsComp from './components/Savings';
import Chat from './components/Chat';
import UserSettings from './components/UserSettings';

const App: React.FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'planner' | 'goals' | 'finance' | 'savings' | 'chat' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');

  // Real-time Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [savings, setSavings] = useState<Savings[]>([]);

  const BOSS_EMAIL = "umarabdullayev338@gmail.com";
  const isBoss = user?.email === BOSS_EMAIL;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubTasks = onSnapshot(query(collection(db, "tasks"), where("userId", "==", user.uid)), (snap) => {
      setTasks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });

    const unsubGoals = onSnapshot(query(collection(db, "goals"), where("userId", "==", user.uid)), (snap) => {
      setGoals(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal)));
    });

    const unsubTx = onSnapshot(query(collection(db, "transactions"), where("userId", "==", user.uid)), (snap) => {
      setTransactions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    });

    const unsubSavings = onSnapshot(query(collection(db, "savings"), where("userId", "==", user.uid)), (snap) => {
      setSavings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Savings)));
    });

    return () => { unsubTasks(); unsubGoals(); unsubTx(); unsubSavings(); };
  }, [user]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
          await updateProfile(userCredential.user, { displayName });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setAuthError('Email yoki parol noto\'g\'ri');
      } else if (error.code === 'auth/email-already-in-use') {
        setAuthError('Ushbu email allaqachon ro\'yxatdan o\'tgan');
      } else if (error.code === 'auth/weak-password') {
        setAuthError('Parol juda zaif (kamida 6 ta belgi)');
      } else {
        setAuthError('Tizimga kirishda xatolik yuz berdi');
      }
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold animate-pulse">Hayot Yo'li yuklanmoqda...</p>
      </div>
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500 rounded-full blur-[120px]"></div>
      </div>

      <div className="glass w-full max-w-md p-10 rounded-[2.5rem] shadow-2xl animate-up relative z-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl mb-6">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">Hayot Yo'li</h1>
          <p className="text-slate-500 font-medium">Xush kelibsiz! Platformaga kirish uchun tizimdan foydalaning.</p>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4">
          {isRegistering && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="To'liq ismingiz" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 focus:ring-2 ring-indigo-500 transition-all outline-none"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="email" 
              placeholder="Email manzilingiz" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 focus:ring-2 ring-indigo-500 transition-all outline-none"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="password" 
              placeholder="Parol" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-700 focus:ring-2 ring-indigo-500 transition-all outline-none"
            />
          </div>

          {authError && (
            <p className="text-rose-500 text-xs font-bold text-center px-2">{authError}</p>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 mt-2"
          >
            {isRegistering ? <UserPlus className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            {isRegistering ? 'Ro\'yxatdan o\'tish' : 'Tizimga kirish'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => {
              setIsRegistering(!isRegistering);
              setAuthError('');
            }}
            className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors"
          >
            {isRegistering ? "Akkauntingiz bormi? Kirish" : "Akkauntingiz yo'qmi? Ro'yxatdan o'tish"}
          </button>
        </div>
      </div>
    </div>
  );

  const menuItems = [
    { id: 'dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
    { id: 'planner', label: 'Rejalar', icon: CheckSquare },
    { id: 'goals', label: 'Maqsadlar', icon: Target },
    { id: 'finance', label: 'Moliya', icon: Wallet },
    { id: 'savings', label: 'Jamg\'arma', icon: PiggyBank },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 sidebar-glass transition-transform duration-300 md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className={`w-12 h-12 bg-gradient-to-tr ${isBoss ? 'from-amber-400 to-orange-600' : 'from-indigo-600 to-purple-600'} rounded-2xl flex items-center justify-center shadow-lg`}>
              {isBoss ? <ShieldCheck className="w-7 h-7 text-white" /> : <Zap className="w-7 h-7 text-white" />}
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-800">Hayot Yo'li</h1>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                {isBoss ? 'Boss Edition' : 'Pro OS v3.1'}
              </span>
            </div>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as any); setIsSidebarOpen(false); }}
                className={`
                  group w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300
                  ${activeTab === item.id 
                    ? 'bg-white shadow-sm text-indigo-600' 
                    : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'}
                `}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="font-semibold text-sm">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-200">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-5 py-3 rounded-2xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-semibold text-sm">Chiqish</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen w-full">
        <header className="h-20 flex items-center justify-between px-6 md:px-10 sticky top-0 z-40 bg-white/40 backdrop-blur-md border-b border-white/20">
          <div className="flex items-center gap-4">
            <button className="md:hidden" onClick={() => setIsSidebarOpen(true)}><Menu className="w-6 h-6 text-slate-600" /></button>
            <div className="hidden sm:flex items-center bg-white/50 rounded-2xl px-4 py-2 border border-white/30 w-80">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input type="text" placeholder="Qidirish..." className="bg-transparent border-none focus:ring-0 text-sm w-full outline-none" />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">{user.displayName || 'Foydalanuvchi'}</p>
              <p className="text-[10px] font-bold text-indigo-500 uppercase">{isBoss ? 'Super Admin' : 'Foydalanuvchi'}</p>
            </div>
            <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-white shadow-md">
              <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="User" />
            </div>
          </div>
        </header>

        <main className="p-6 md:p-10 flex-1 w-full animate-up overflow-x-hidden">
          {activeTab === 'dashboard' && <Dashboard tasks={tasks} goals={goals} transactions={transactions} />}
          {activeTab === 'planner' && <Planner tasks={tasks} user={user} />}
          {activeTab === 'goals' && <Goals goals={goals} user={user} />}
          {activeTab === 'finance' && <Finance transactions={transactions} user={user} />}
          {activeTab === 'savings' && <SavingsComp savings={savings} transactions={transactions} user={user} />}
          {activeTab === 'chat' && <Chat user={user} isBoss={isBoss} />}
          {activeTab === 'settings' && <UserSettings user={user} tasks={tasks} transactions={transactions} />}
        </main>
      </div>
    </div>
  );
};

export default App;
