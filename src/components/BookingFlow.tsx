import { useState } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import { motion } from 'motion/react';
import { 
  MapPin, 
  ArrowRight, 
  CreditCard, 
  Calendar, 
  Info,
  CheckCircle2,
  X,
  Navigation,
  MessageCircle,
  Phone
} from 'lucide-react';
import { Car, Booking } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 31.2741,
  lng: 72.3312
};

export const BookingFlow = ({ car, onClose }: { car: Car, onClose: () => void }) => {
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [pickupLocation, setPickupLocation] = useState(center);
  const [address, setAddress] = useState('Jhang City, Punjab, Pakistan');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState('');

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE" // Agent Note: Replace with real key in production
  });

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      setPickupLocation({ lat: e.latLng.lat(), lng: e.latLng.lng() });
    }
  };

  const createBooking = async () => {
    if (!profile) return;
    setIsSubmitting(true);
    
    const id = `BOOK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    setBookingId(id);

    try {
      await setDoc(doc(db, 'bookings', id), {
        carId: car.id,
        ownerId: car.ownerId,
        customerId: profile.uid,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
        totalAmount: car.pricePerDay,
        advancePaid: false,
        status: 'pending',
        pickupLocation: { ...pickupLocation, address },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setStep(3);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[70] flex items-center justify-center lg:p-10">
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white w-full max-w-6xl h-full lg:h-[850px] lg:rounded-[48px] overflow-hidden flex flex-col lg:flex-row relative shadow-2xl"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-[80] p-3 bg-white hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-all shadow-sm"
        >
          <X size={24} />
        </button>

        {/* Left Side: Info & Progress */}
        <div className="w-full lg:w-[400px] bg-slate-50 p-10 flex flex-col justify-between border-r border-slate-100">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="px-4 py-1.5 bg-brand-500 text-white rounded-full text-xs font-bold uppercase tracking-wider">
                Step {step} of 3
              </div>
            </div>

            <h2 className="text-3xl font-black mb-6 leading-tight">
              {step === 1 && "Confirm Pick-up Location"}
              {step === 2 && "Review Details"}
              {step === 3 && "Advance Payment"}
            </h2>

            <div className="space-y-6">
               <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm transition-all duration-300">
                <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm">
                  <img src={car.images[0]} className="w-full h-full object-cover" alt="" />
                </div>
                <div>
                  <p className="font-bold text-sm tracking-tight">{car.name}</p>
                  <p className="text-xs text-brand-600 font-bold">Rs. {car.pricePerDay}/day</p>
                </div>
              </div>

              {step >= 2 && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-brand-100 text-brand-600 rounded-lg"><MapPin size={16} /></div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Location</p>
                      <p className="text-xs font-bold leading-relaxed">{address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-brand-100 text-brand-600 rounded-lg"><Calendar size={16} /></div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Duration</p>
                      <p className="text-xs font-bold leading-relaxed">24 Hours (Next Day Return)</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <div className="p-6 bg-brand-900 rounded-[32px] text-white">
             <div className="flex justify-between items-center mb-4">
                <p className="text-slate-400 text-xs font-medium tracking-tight">Advance Payment</p>
                <div className="px-2 py-1 bg-brand-500 text-white rounded-lg text-[10px] font-bold">MANDATORY</div>
             </div>
             <p className="text-3xl font-black mb-1">Rs. 1,000</p>
             <p className="text-[10px] text-brand-400 font-bold tracking-widest uppercase mb-4">Secures your booking</p>
             <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-slate-800/50 p-2 rounded-xl">
                <Info size={12} className="text-brand-500" />
                Remaining Rs. {car.pricePerDay - 1000} payable on pickup.
             </div>
          </div>
        </div>

        {/* Right Side: Interactive Content */}
        <div className="flex-1 bg-white flex flex-col">
          <div className="flex-1 relative">
            {step === 1 && (
              <div className="h-full w-full relative">
                {isLoaded ? (
                  <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={center}
                    zoom={15}
                    onClick={handleMapClick}
                    options={{
                       disableDefaultUI: true,
                       styles: [
                          {
                            "featureType": "all",
                            "elementType": "labels.text.fill",
                            "stylers": [{ "color": "#7c93a3" }, { "lightness": "-10" }]
                          },
                          // Simplified dark/clean style
                       ]
                    }}
                  >
                    <MarkerF 
                       position={pickupLocation} 
                       icon="https://maps.google.com/mapfiles/ms/icons/blue-dot.png"
                    />
                  </GoogleMap>
                ) : (
                  <div className="h-full bg-slate-50 flex items-center justify-center text-slate-400 p-20 text-center">
                    <p className="max-w-xs">Loading Maps API... (If this persists, check your Google Maps API key in the code)</p>
                  </div>
                )}
                <div className="absolute bottom-8 left-8 right-8 bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-2xl flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-brand-500 text-white rounded-2xl shadow-lg shadow-brand-500/20"><MapPin size={24} /></div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Pick-up Location</p>
                        <p className="text-sm font-bold truncate max-w-md">{address}</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => setStep(2)}
                    className="p-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl transition-all shadow-xl shadow-slate-900/20"
                   >
                    <ArrowRight size={24} />
                   </button>
                </div>
              </div>
            )}

            {step === 2 && (
               <div className="h-full flex items-center justify-center p-20 text-slate-910">
                 <div className="max-w-md text-center space-y-8">
                    <div className="w-24 h-24 bg-brand-50 rounded-[32px] mx-auto flex items-center justify-center text-brand-600 shadow-sm border border-brand-100">
                      <ShieldCheck size={48} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black mb-4">Safe & Secure</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">By clicking confirm, you agree to the rental terms. An advance of Rs. 1,000 is required via Easypaisa to finalise this booking.</p>
                    </div>
                    <button 
                      onClick={createBooking}
                      disabled={isSubmitting}
                      className="w-full py-5 bg-brand-500 hover:bg-brand-600 text-white rounded-3xl font-black shadow-2xl shadow-brand-500/30 transition-all flex items-center justify-center gap-3"
                    >
                      {isSubmitting ? "Processing..." : <><CheckCircle2 size={24} /> Confirm & Pay Advance</>}
                    </button>
                 </div>
               </div>
            )}

            {step === 3 && (
               <div className="h-full flex items-center justify-center p-10 md:p-20 text-slate-900">
                 <div className="max-w-lg w-full bg-slate-50 p-10 rounded-[48px] border border-slate-100 text-center space-y-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[28px] mx-auto flex items-center justify-center">
                      <CheckCircle2 size={40} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black mb-2">Booking Created</h3>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Order ID: {bookingId}</p>
                      <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100 space-y-4 text-left">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold">Transfer Advance to:</p>
                          <CreditCard size={20} className="text-brand-500" />
                        </div>
                        <div>
                          <p className="text-3xl font-black text-slate-900">03xx-xxxxxxx</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Easypaisa Mobile Account</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <a 
                        href={`https://wa.me/92xxxxxxxxxx?text=I've sent the advance of Rs. 1000 for Booking ${bookingId}`}
                        target="_blank"
                        className="flex flex-col items-center gap-3 p-6 bg-white rounded-3xl border border-slate-100 hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm group"
                       >
                         <MessageCircle size={32} className="text-slate-300 group-hover:text-emerald-500" />
                         <span className="text-xs font-black uppercase tracking-widest">WhatsApp</span>
                       </a>
                        <a 
                        href="tel:+92xxxxxxxxxx"
                        className="flex flex-col items-center gap-3 p-6 bg-white rounded-3xl border border-slate-100 hover:border-brand-500 hover:text-brand-600 transition-all shadow-sm group"
                       >
                         <Phone size={32} className="text-slate-300 group-hover:text-brand-500" />
                         <span className="text-xs font-black uppercase tracking-widest">Call Now</span>
                       </a>
                    </div>

                    <button 
                      onClick={onClose}
                      className="w-full text-slate-400 hover:text-slate-900 text-sm font-bold transition-colors"
                    >
                      Return to Dashboard
                    </button>
                 </div>
               </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
