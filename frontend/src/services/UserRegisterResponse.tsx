export interface UserRegisterResponse {
  token: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  isAdmin: boolean;
}
