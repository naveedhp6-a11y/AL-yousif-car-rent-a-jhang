export type UserRole = 'admin' | 'owner' | 'customer';
export type CNICStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type CarStatus = 'available' | 'rented' | 'maintenance';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  cnicStatus: CNICStatus;
  cnicFront?: string;
  cnicBack?: string;
  blueTick: boolean;
  photoURL?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Car {
  id: string;
  ownerId: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  images: string[];
  status: CarStatus;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  description: string;
  createdAt: any;
  updatedAt: any;
}

export interface Booking {
  id: string;
  carId: string;
  ownerId: string;
  customerId: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  advancePaid: boolean;
  status: BookingStatus;
  pickupLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  paymentScreenshot?: string;
  createdAt: any;
  updatedAt: any;
}

export interface AppSettings {
  appName: string;
  easypaisaNumber: string;
  commissionRate: number;
  supportContact: string;
}
