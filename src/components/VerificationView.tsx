import { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, Upload, CheckCircle2, AlertTriangle, FileText, Camera } from 'lucide-react';
import { cn } from '../lib/utils';

export const VerificationView = () => {
  const { profile } = useAuth();
  const [step, setStep] = useState(profile?.cnicStatus === 'none' ? 1 : 2);
  const [isUploading, setIsUploading] = useState(false);

  // Simplified upload logic for demo - in real app would use Firebase Storage
  const handleVerify = async () => {
    if (!profile) return;
    setIsUploading(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        cnicStatus: 'pending',
        updatedAt: serverTimestamp()
      });
      setStep(2);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  if (profile?.cnicStatus === 'verified') {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 space-y-6">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-3xl font-bold">Identity Verified</h2>
        <p className="text-slate-500">Your account is fully verified. You can now book any car on the platform and you have the "Blue Tick" badge. Enjoy your rides!</p>
        <div className="flex justify-center gap-2 items-center text-brand-600 font-bold bg-brand-50 px-6 py-2 rounded-full w-fit mx-auto">
          <ShieldCheck size={20} /> Verified Customer
        </div>
      </div>
    );
  }

  if (profile?.cnicStatus === 'pending') {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 space-y-6 text-slate-900 bg-white p-12 rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-full mx-auto flex items-center justify-center animate-pulse">
          <ShieldCheck size={48} />
        </div>
        <h2 className="text-3xl font-bold">Verification Pending</h2>
        <p className="text-slate-500">Your CNIC documents are currently being reviewed by our admin team. This usually takes 2-4 hours. You'll be notified once approved.</p>
        <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-400">
          Submitted on {new Date().toLocaleDateString()}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start py-10">
      <div className="space-y-8">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold">Identity Verification</h2>
          <p className="text-slate-500">To maintain a secure community, we require all customers to verify their identity using a National ID Card (CNIC).</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center shrink-0 text-sm font-bold">1</div>
            <div>
              <p className="font-bold">Upload Documents</p>
              <p className="text-sm text-slate-400">Clear photos of the front and back of your CNIC card.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center shrink-0 text-sm font-bold">2</div>
            <div>
              <p className="font-bold">Admin Review</p>
              <p className="text-sm text-slate-400">Our team verifies your details within a few hours.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center shrink-0 text-sm font-bold">3</div>
            <div>
              <p className="font-bold">Get Verified</p>
              <p className="text-sm text-slate-400">Enjoy full access and the "Blue Tick" of trust.</p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-900 rounded-3xl text-white space-y-4">
          <div className="flex items-center gap-2 text-brand-400 font-bold text-sm">
            <AlertTriangle size={16} /> Privacy Note
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">Your identification data is stored securely and used only for verification purposes. We do not share your private documents with car owners.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8">
        <div className="space-y-6">
          <div className="group relative">
            <label className="text-sm font-bold mb-2 block">CNIC Front Side</label>
            <div className="h-48 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center hover:border-brand-500 hover:bg-brand-50 transition-all cursor-pointer group-hover:shadow-lg group-hover:shadow-brand-500/10">
              <Camera size={32} className="text-slate-300 group-hover:text-brand-500 mb-2" />
              <p className="text-xs text-slate-400 font-medium">Click to upload or drag & drop</p>
            </div>
          </div>

          <div className="group relative">
            <label className="text-sm font-bold mb-2 block">CNIC Back Side</label>
            <div className="h-48 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center hover:border-brand-500 hover:bg-brand-50 transition-all cursor-pointer group-hover:shadow-lg group-hover:shadow-brand-500/10">
              <Camera size={32} className="text-slate-300 group-hover:text-brand-500 mb-2" />
              <p className="text-xs text-slate-400 font-medium">Click to upload or drag & drop</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleVerify}
          disabled={isUploading}
          className="w-full py-4 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl font-bold shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
        >
          {isUploading ? "Uploading..." : <><ShieldCheck size={20} /> Submit for Verification</>}
        </button>
      </div>
    </div>
  );
};
