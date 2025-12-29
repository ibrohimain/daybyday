
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { ChatMessage } from '../types';
// Fix: Added missing MessageSquare icon to imports from lucide-react
import { Send, User, Crown, MessageSquare } from 'lucide-react';

interface Props {
  user: any;
  isBoss: boolean;
}

const Chat: React.FC<Props> = ({ user, isBoss }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "chat"), orderBy("timestamp", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)).reverse());
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });
    return () => unsubscribe();
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await addDoc(collection(db, "chat"), {
      userId: user.uid,
      userName: user.displayName,
      userPhoto: user.photoURL,
      text: input,
      timestamp: serverTimestamp()
    });
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto glass rounded-[2.5rem] flex flex-col h-[70vh] overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/50">
        <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
          <MessageSquare className="text-indigo-600" /> Jamiyat Chati
        </h3>
        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest animate-pulse">Online</span>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg) => {
          const isMe = msg.userId === user.uid;
          const isMsgBoss = msg.userId === "DAtAdAyBoSsIdHeRe" || msg.userName?.includes('Boss'); // Or check email if you store it
          
          return (
            <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-sm flex-shrink-0 border-2 border-white">
                <img src={msg.userPhoto} alt="User" />
              </div>
              <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400">{msg.userName}</span>
                  {msg.userName?.includes('Abdu') && <Crown size={10} className="text-amber-500" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm font-semibold shadow-sm ${isMe ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700'}`}>
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={sendMessage} className="p-6 bg-white/50 border-t border-slate-100 flex gap-4">
        <input 
          type="text" value={input} onChange={e => setInput(e.target.value)}
          className="flex-1 bg-slate-100 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 outline-none"
          placeholder="Xabaringizni yozing..."
        />
        <button type="submit" className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg">
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
