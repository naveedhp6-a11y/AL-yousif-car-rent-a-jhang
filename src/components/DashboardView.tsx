import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Car, Booking } from '../types';
import { 
  Users, 
  Car as CarIcon, 
  Briefcase, 
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color, subvalue }: { label: string, value: string | number, icon: any, color: string, subvalue?: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{label}</p>
      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center text-white shadow-sm`}>
        <Icon size={16} />
      </div>
    </div>
    <div>
      <p className="text-2xl font-black text-slate-900">{value}</p>
      {subvalue && <p className="text-[10px] text-emerald-600 font-bold mt-1">{subvalue}</p>}
    </div>
  </div>
);

export const DashboardView = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ cars: 0, bookings: 0, pending: 0, customers: 0 });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!profile) return;

    // Fetch stats based on role
    const fetchData = async () => {
      // In a real app, these would be separate queries or cloud functions
      // Mock stats for now or logic depends on role
    };
    fetchData();

    // Real-time listener for recent bookings
    let q;
    if (profile.role === 'admin') {
      q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(5));
    } else if (profile.role === 'owner') {
      q = query(collection(db, 'bookings'), where('ownerId', '==', profile.uid), orderBy('createdAt', 'desc'), limit(5));
    } else {
      q = query(collection(db, 'bookings'), where('customerId', '==', profile.uid), orderBy('createdAt', 'desc'), limit(5));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRecentBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
    });

    return () => unsubscribe();
  }, [profile]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Cars" value={12} icon={CarIcon} color="bg-blue-500" />
        <StatCard label="Total Bookings" value={48} icon={Briefcase} color="bg-brand-500" />
        <StatCard label="Pending Approval" value={3} icon={Clock} color="bg-amber-500" />
        <StatCard label="Verified Users" value={120} icon={CheckCircle2} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-lg font-bold">Recent Bookings</h3>
              <button className="text-brand-600 text-sm font-semibold hover:underline">View All</button>
            </div>
            <div className="divide-y divide-slate-50">
              {recentBookings.length > 0 ? recentBookings.map(booking => (
                <div key={booking.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                      <CarIcon className="text-slate-400" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Booking #{booking.id.slice(0, 8)}</p>
                      <p className="text-xs text-slate-400">{new Date(booking.createdAt?.toDate()).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-bold text-sm">Rs. {booking.totalAmount}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                        {booking.advancePaid ? 'Paid' : 'Pending Advance'}
                      </p>
                    </div>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      booking.status === 'confirmed' ? "bg-emerald-100 text-emerald-600" :
                      booking.status === 'pending' ? "bg-amber-100 text-amber-600" :
                      "bg-slate-100 text-slate-600"
                    )}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="p-10 text-center text-slate-400">
                  <p>No recent bookings found.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-brand-900 text-white p-8 rounded-3xl relative overflow-hidden">
            <TrendingUp className="absolute top-4 right-4 text-brand-500/20" size={100} />
            <h3 className="text-xl font-bold mb-2">Owner Earnings</h3>
            <p className="text-slate-400 text-sm mb-6">Your total balance this month</p>
            <p className="text-4xl font-bold mb-8">Rs. 24,500</p>
            <button className="w-full py-3 bg-brand-500 hover:bg-brand-600 transition-colors rounded-xl font-bold text-sm">
              Request Payout
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-500" />
              Notifications
            </h3>
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-xs text-amber-800 font-medium">Please complete CNIC verification to book cars.</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-800 font-medium">New car added in your area: Honda Civic 2024.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
