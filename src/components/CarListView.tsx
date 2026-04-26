import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, addDoc, serverTimestamp, setDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Car, CarStatus, UserProfile } from '../types';
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  ChevronRight, 
  CheckCircle2,
  Phone,
  MessageCircle,
  Clock,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';

// --- Car Card ---
const CarCard = ({ car, owner, onView }: { car: Car, owner?: UserProfile, onView: () => void }) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group overflow-hidden">
      <div className="relative h-56 overflow-hidden">
        <img 
          src={car.images[0] || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800"} 
          alt={car.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1 shadow-sm">
          <Zap size={12} className="text-amber-500 fill-amber-500" /> Instant Book
        </div>
        <div className="absolute bottom-4 left-4 flex gap-1">
          <span className="px-2 py-1 bg-slate-900/40 backdrop-blur-md text-white text-[10px] rounded-lg">2024 Model</span>
          <span className="px-2 py-1 bg-slate-900/40 backdrop-blur-md text-white text-[10px] rounded-lg">Automatic</span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold group-hover:text-brand-600 transition-colors">{car.name}</h3>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <MapPin size={12} /> Jhang, Punjab
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-brand-600">Rs {car.pricePerDay}</p>
            <p className="text-[10px] text-slate-400">per day</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-slate-50 mb-6">
          <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden shrink-0">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${car.ownerId}`} alt="" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate flex items-center gap-1">
              Owner Verified
              <ShieldCheck size={12} className="text-blue-500" />
            </p>
            <p className="text-[10px] text-slate-400">4.9 Rating (120 trips)</p>
          </div>
          <div className="flex text-amber-400">
            {[1,2,3,4,5].map(i => <Star key={i} size={10} fill="currentColor" />)}
          </div>
        </div>

        <button 
          onClick={onView}
          className="w-full py-3 bg-slate-50 hover:bg-brand-500 hover:text-white transition-all duration-300 rounded-xl font-bold text-sm text-slate-600 flex items-center justify-center gap-2"
        >
          {owner?.blueTick === false ? "Owner Unverified" : "View Details"} <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

// --- Main View ---
export const CarListView = ({ onSelectCar }: { onSelectCar: (car: Car) => void }) => {
  const { profile } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    let q = query(collection(db, 'cars'));
    if (profile?.role === 'owner') {
      q = query(collection(db, 'cars'), where('ownerId', '==', profile.uid));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCars(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Car)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    // Quick demo addition
    try {
      await addDoc(collection(db, 'cars'), {
        ownerId: profile.uid,
        name: "Toyota Corolla GLI",
        brand: "Toyota",
        model: "Corolla",
        year: 2022,
        pricePerDay: 5000,
        images: ["https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800"],
        status: 'available',
        location: { lat: 31.2741, lng: 72.3312, address: 'Jhang City' },
        description: "Well maintained family car with AC and smooth drive.",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectCar = (car: Car) => {
    if (profile?.cnicStatus !== 'verified' && profile?.role === 'customer') {
      alert("Please complete identity verification (CNIC) before booking a car.");
      return;
    }
    onSelectCar(car);
  };

  return (
    <div className="space-y-8">
      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-brand-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search cars by name or brand..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white border border-slate-100 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
            <Filter size={18} /> Filters
          </button>
          
          {profile?.role === 'owner' && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
            >
              <Plus size={18} /> Add New Car
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => (
            <div key={i} className="h-80 bg-slate-100 rounded-[32px] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {cars.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map(car => (
            <CarCard key={car.id} car={car} onView={() => handleSelectCar(car)} />
          ))}
          {cars.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center text-slate-300">
                <CarIcon size={32} />
              </div>
              <p className="text-slate-400 font-medium">No cars found in this category.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Car Modal (Simplified for demo) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-10 max-w-lg w-full shadow-2xl relative"
          >
            <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-900">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold mb-6">List Your Vehicle</h2>
            <form onSubmit={handleAddCar} className="space-y-4 text-slate-900">
              <div className="p-6 bg-brand-50 rounded-2xl text-brand-700 text-sm font-medium border border-brand-100">
                This is a quick demo. Clicking "List Car" will add a sample Toyota Corolla to your listings.
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl font-bold transition-all shadow-lg shadow-brand-500/20"
              >
                List Car Now
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
