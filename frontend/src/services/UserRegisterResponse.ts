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