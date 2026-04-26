import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile } from '../types';
import { 
  Users, 
  ShieldCheck, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Mail,
  Phone,
  Search
} from 'lucide-react';
import { cn } from '../lib/utils';

export const AdminUsersView = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ ...doc.data() } as UserProfile)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleVerify = async (uid: string, status: 'verified' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        cnicStatus: status,
        blueTick: status === 'verified',
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or email..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:outline-none focus:border-brand-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-brand-500 rounded-full" />
            <span className="text-slate-500">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full" />
            <span className="text-slate-500">Owner</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span className="text-slate-500">Customer</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="p-6 text-xs font-black uppercase tracking-widest text-slate-400">User</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest text-slate-400">Role</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest text-slate-400">Verification</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest text-slate-400">CNIC Files</th>
              <th className="p-6 text-xs font-black uppercase tracking-widest text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredUsers.map(user => (
              <tr key={user.uid} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl overflow-hidden bg-brand-100 flex-shrink-0">
                      <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 flex items-center gap-1">
                        {user.displayName}
                        {user.blueTick && <CheckCircle2 size={14} className="text-blue-500 fill-blue-500/10" />}
                      </p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    user.role === 'admin' ? "bg-brand-100 text-brand-600" :
                    user.role === 'owner' ? "bg-emerald-100 text-emerald-600" :
                    "bg-blue-100 text-blue-600"
                  )}>
                    {user.role}
                  </span>
                </td>
                <td className="p-6">
                  <div className="flex flex-col gap-1">
                    <span className={cn(
                      "text-xs font-bold capitalize flex items-center gap-1",
                      user.cnicStatus === 'verified' ? "text-emerald-500" :
                      user.cnicStatus === 'pending' ? "text-amber-500" :
                      user.cnicStatus === 'rejected' ? "text-red-500" :
                      "text-slate-400"
                    )}>
                      {user.cnicStatus === 'verified' && <CheckCircle2 size={12} />}
                      {user.cnicStatus === 'pending' && <Clock size={12} />}
                      {user.cnicStatus === 'rejected' && <XCircle size={12} />}
                      {user.cnicStatus}
                    </span>
                    <p className="text-[10px] text-slate-400">Created: {new Date(user.createdAt?.toDate()).toLocaleDateString()}</p>
                  </div>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-2">
                    {user.cnicStatus !== 'none' ? (
                      <>
                        <button className="p-2 bg-slate-100 hover:bg-brand-50 text-slate-500 hover:text-brand-600 rounded-lg transition-colors flex items-center gap-2 text-[10px] font-bold">
                          <ExternalLink size={14} /> Front
                        </button>
                        <button className="p-2 bg-slate-100 hover:bg-brand-50 text-slate-500 hover:text-brand-600 rounded-lg transition-colors flex items-center gap-2 text-[10px] font-bold">
                          <ExternalLink size={14} /> Back
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-300">No documents</span>
                    )}
                  </div>
                </td>
                <td className="p-6 text-slate-900 border-collapse">
                  <div className="flex items-center gap-2">
                    {user.cnicStatus === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleVerify(user.uid, 'verified')}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold transition-all shadow-lg shadow-emerald-500/20"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleVerify(user.uid, 'rejected')}
                          className="px-3 py-1.5 bg-white border border-red-200 text-red-500 hover:bg-red-50 rounded-lg text-[10px] font-bold transition-all"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-900">
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
