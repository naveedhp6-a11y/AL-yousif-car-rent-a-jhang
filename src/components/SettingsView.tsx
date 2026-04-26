import { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { AppSettings } from '../types';
import { Save, Settings as SettingsIcon, CreditCard, Info, Globe } from 'lucide-react';

export const SettingsView = () => {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<AppSettings>({
    appName: 'Al Yousif Rent a Car',
    easypaisaNumber: '03xx-xxxxxxx',
    commissionRate: 10,
    supportContact: '92xxxxxxxxxx'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'global');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setSettings(snap.data() as AppSettings);
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDoc(doc(db, 'settings', 'global'), {
        ...settings,
        updatedAt: serverTimestamp()
      });
      alert('Settings updated successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 text-slate-800">
      <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm space-y-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
            <SettingsIcon size={24} />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Platform Settings</h3>
            <p className="text-slate-400 text-sm">Control global application parameters</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Globe size={14} className="text-brand-500" /> App Name
              </label>
              <input 
                type="text" 
                value={settings.appName}
                onChange={e => setSettings({...settings, appName: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <CreditCard size={14} className="text-brand-500" /> Easypaisa Number
              </label>
              <input 
                type="text" 
                value={settings.easypaisaNumber}
                onChange={e => setSettings({...settings, easypaisaNumber: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Info size={14} className="text-brand-500" /> Commission Rate (%)
              </label>
              <input 
                type="number" 
                value={settings.commissionRate}
                onChange={e => setSettings({...settings, commissionRate: Number(e.target.value)})}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Phone size={14} className="text-brand-500" /> Support Contact (WhatsApp)
              </label>
              <input 
                type="text" 
                value={settings.supportContact}
                onChange={e => setSettings({...settings, supportContact: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-brand-500 transition-all font-bold"
              />
            </div>
          </div>

          <div className="p-6 bg-slate-900 rounded-3xl text-white">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Save size={18} className="text-brand-500" /> Administrative Notice
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              These settings affect all users immediately. Changes to the advance payment amount should be coordinated with the development team as they are currently hardcoded to Rs. 1000 for security.
            </p>
          </div>

          <button 
            type="submit"
            disabled={saving}
            className="w-full py-5 bg-brand-500 hover:bg-brand-600 text-white rounded-[24px] font-black shadow-2xl shadow-brand-500/20 transition-all flex items-center justify-center gap-3"
          >
            {saving ? "Saving Changes..." : <><Save size={20} /> Update Platform Settings</>}
          </button>
        </form>
      </div>
    </div>
  );
};
