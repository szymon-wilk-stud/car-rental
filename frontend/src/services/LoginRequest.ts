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