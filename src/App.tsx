import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, 
  MapPin, 
  ShieldCheck, 
  CreditCard, 
  LayoutDashboard, 
  Settings, 
  Users, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { auth } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { cn } from './lib/utils';

// --- Views ---
import { DashboardView } from './components/DashboardView';
import { CarListView } from './components/CarListView';
import { VerificationView } from './components/VerificationView';
import { AdminUsersView } from './components/AdminUsersView';
import { SettingsView } from './components/SettingsView';
import { BookingFlow } from './components/BookingFlow';
import { Car as CarType } from './types';

// --- Sidebar ---
const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  if (!profile) return null;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'owner', 'customer'] },
    { id: 'browse', label: 'Browse Cars', icon: Car, roles: ['customer', 'admin'] },
    { id: 'my-cars', label: 'My Vehicles', icon: Car, roles: ['owner'] },
    { id: 'users', label: 'Users', icon: Users, roles: ['admin'] },
    { id: 'verification', label: 'Identity', icon: ShieldCheck, roles: ['customer'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(profile.role));

  return (
    <>
      <div className="fixed top-4 left-4 z-50 lg:hidden">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 bg-white rounded-lg shadow-md border border-slate-100"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 280 : 0, opacity: isOpen ? 1 : 0 }}
        className={cn(
          "fixed inset-y-0 left-0 bg-slate-900 text-white z-40 overflow-hidden lg:relative lg:block shrink-0",
          !isOpen && "lg:hidden"
        )}
      >
        <div className="p-8 w-[280px] h-full flex flex-col">
          <div className="flex items-center gap-3 mb-10 px-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
              AY
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-tight">Al Yousif</h1>
              <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-0.5">Car Rental Jhang</p>
            </div>
          </div>

          <nav className="space-y-1 flex-1 px-4">
            {filteredItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) setIsOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group text-sm font-bold",
                  activeTab === item.id 
                    ? "bg-blue-50 text-blue-700 shadow-sm" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                )}
              >
                <item.icon size={18} className={cn(activeTab === item.id ? "text-blue-600" : "group-hover:text-blue-400 transition-colors")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-8 border-t border-slate-800 px-4 pb-8">
            <div className="p-4 bg-white/5 backdrop-blur-md rounded-[20px] mb-4 flex items-center gap-3 border border-white/5">
              <div className="w-10 h-10 rounded-xl bg-slate-700/50 overflow-hidden shrink-0 border border-white/10">
                <img src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`} alt="" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black truncate flex items-center gap-1.5 leading-tight text-white">
                  {profile.displayName}
                  {profile.blueTick && <div className="blue-tick">✓</div>}
                </p>
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">Super Admin</p>
              </div>
            </div>
            <button 
              onClick={() => signOut(auth)}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all text-xs font-bold uppercase tracking-widest"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

// --- Landing / Login Page ---
const LoginPage = () => {
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFAFA] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-brand-50 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 opacity-40 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-slate-200 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/3 opacity-40 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-white p-12 lg:p-20 rounded-[60px] shadow-2xl shadow-slate-200/50 border border-slate-100 z-10 text-center"
      >
        <div className="w-24 h-24 bg-brand-500 rounded-[32px] mx-auto flex items-center justify-center text-white font-bold text-4xl mb-10 shadow-2xl shadow-brand-500/30">
          AY
        </div>
        <h1 className="text-4xl lg:text-5xl font-black mb-4 tracking-tighter text-slate-900">Al Yousif Rent a Car</h1>
        <p className="text-slate-400 font-medium mb-12 text-lg">Premium Vehicle Hub. Jhang's First Choice.</p>

        <button 
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="w-full flex items-center justify-center gap-4 py-5 px-8 bg-slate-900 rounded-[28px] font-black text-white hover:bg-slate-800 transition-all duration-500 shadow-2xl shadow-slate-900/20 disabled:opacity-50 group hover:scale-[1.02] active:scale-95"
        >
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
             <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="" />
          </div>
          <span className="text-lg">{isLoggingIn ? "Authenticating..." : "Continue with Google"}</span>
        </button>

        <div className="mt-16 pt-16 border-t border-slate-50 flex items-center justify-center gap-12">
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900">120+</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Fleets</p>
          </div>
          <div className="w-px h-10 bg-slate-100" />
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900">5k</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Users</p>
          </div>
          <div className="w-px h-10 bg-slate-100" />
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900">4.9</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Star Rate</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- App Root ---
export default function App() {
  const { user, profile, loading, isInitialized } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);

  if (!isInitialized || loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FAFAFA]">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 border-[6px] border-brand-500 border-t-transparent rounded-[24px]"
        />
      </div>
    );
  }

  if (!user || !profile) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView />;
      case 'browse': return <CarListView onSelectCar={(car) => setSelectedCar(car)} />; 
      case 'my-cars': return <CarListView onSelectCar={(car) => setSelectedCar(car)} />; 
      case 'users': return <AdminUsersView />;
      case 'verification': return <VerificationView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto scroll-smooth">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="bg-white border border-slate-200 px-6 py-4 rounded-2xl flex-1 flex flex-col md:flex-row md:items-center gap-8 shadow-sm">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Current View</span>
              <h2 className="text-xl font-bold tracking-tight capitalize text-slate-900">{activeTab.replace('-', ' ')}</h2>
            </div>
            <div className="hidden md:block w-px h-8 bg-slate-100" />
            <div className="flex gap-10">
               <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Rentals</p>
                 <p className="text-lg font-black text-slate-900">42</p>
               </div>
               <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-blue-600">Pending</p>
                 <p className="text-lg font-black text-blue-600">8</p>
               </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              className="px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-200 flex items-center gap-2 hover:bg-blue-700 transition-all"
              onClick={() => setActiveTab('browse')}
            >
               <PlusCircle size={18} /> Add Fleet
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>

        {/* Global Modal for Booking - To be triggered via CarListView context if needed, but for now simplistic */}
        {selectedCar && (
          <BookingFlow car={selectedCar} onClose={() => setSelectedCar(null)} />
        )}
      </main>
    </div>
  );
}
