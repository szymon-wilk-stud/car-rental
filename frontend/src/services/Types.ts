export type Car ={
  id: string;
  make: string;
  model: string;
  price: number;
  fuelType: string;
  gearbox: string;
  seats: number;
  licensePlate: string;
  imageUrl: string;
};
export type AdminCar = Car & {
  available: boolean;
};
export type AdminReservation = {
  id: string;
  car: string;
  customer: string;
  email: string;
  startTimestamp: string;
  endTimestamp: string;
  totalPrice: number;
  paid: boolean;
  status: string;
};

export type AdminCustomer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth?: string;
  drivingLicense?: boolean;
  isAdmin?: boolean;
  hasActiveRental?: boolean;
};
export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token?: string;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  drivingLicense: boolean;
  isAdmin: boolean;
};

export type UserRegisterRequest= {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  dateOfBirth: string;
  drivingLicense: boolean;
};
export type UserRegisterResponse = {
  token: string;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  drivingLicense: boolean;
  isAdmin: boolean;
};
export type PaymentRequest={
  amount:number;
  stripeToken:string;
  carId: string;
  userId: string;
  startTimestamp: string;
  endTimestamp: string;
};
export type Reservation = {
  id: string;
  car: Car;
  startTimestamp: string;
  endTimestamp: string;
  status: string;
  totalPrice: number;
  paymentConfirmed: boolean;
};

export type CreateTicketRequest = {
  reservationId?: string | null;
  category: string;
  description: string;
  email?: string;
  phoneNumber?: string;
};

export type Ticket = {
  id: string;
  category: string;
  description: string;
  email?: string;
  phoneNumber?: string;
  reservation?: Reservation;
};

export type AdminTicket = {
  id: string;
  category: string;
  description: string;
  email?: string;
  phoneNumber?: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  reservation?: {
    id: string;
    car: Car;
    startTimestamp: string;
    endTimestamp: string;
  } | null;
};