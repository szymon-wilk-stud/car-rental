import axios from "axios";
import type {
  AdminCar,
  AdminCustomer,
  AdminReservation,
  Car,
  Reservation,
} from "./Types";
import type { UserRegisterRequest } from "./Types";
import type { UserRegisterResponse } from "./Types";
import type { LoginRequest, LoginResponse, PaymentRequest } from "./Types";
import type { AdminTicket, CreateTicketRequest, Ticket } from "./Types";

export default class ApiService {
  static BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

  static saveToken(token: string): void {
    localStorage.setItem("token", token);
  }
  static getToken() {
    return localStorage.getItem("token");
  }

  static saveIsAdmin(isAdmin: boolean): void {
    localStorage.setItem("isAdmin", String(isAdmin));
  }

  static isAdmin(): boolean {
    return localStorage.getItem("isAdmin") === "true";
  }
  static isCustomer(): boolean {
    const token = this.getToken();
    return !!token && !this.isAdmin();
  }

  static getLoggedInUser(): LoginResponse | null {
    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
  }

  static getUserId(): string | null {
    const user = this.getLoggedInUser();

    return user ? user.id : null;
  }

  static getHeader(): Record<string, string> {
    const token = this.getToken();

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async getAllCars(): Promise<Car[]> {
    const resp = await axios.get<Car[]>(`${this.BASE_URL}/cars`, {
      headers: this.getHeader(),
    });
    return resp.data;
  }

  static async getAvailableCars(
    startTimestamp: string,
    endTimestamp: string,
  ): Promise<Car[]> {
    const response = await axios.get<Car[]>(`${this.BASE_URL}/cars`, {
      headers: this.getHeader(),
      params: {
        startTimestamp,
        endTimestamp,
      },
    });

    return response.data;
  }

  static async calculatePrice(
    carId: string,
    startTimestamp: string,
    endTimestamp: string,
  ): Promise<number> {
    const response = await axios.get<{ totalPrice: number }>(
      `${this.BASE_URL}/reservations/price`,
      { params: { carId, startTimestamp, endTimestamp } },
    );
    return response.data.totalPrice;
  }

  static async registerUser(
    registrationData: UserRegisterRequest,
  ): Promise<UserRegisterResponse> {
    const response = await axios.post<UserRegisterResponse>(
      `${this.BASE_URL}/users`,
      registrationData,
    );

    return response.data;
  }

  static async loginUser(loginData: LoginRequest): Promise<LoginResponse> {
    const response = await axios.post<LoginResponse>(
      `${this.BASE_URL}/users/login`,
      loginData,
      {
        headers: this.getHeader(),
      },
    );

    // Save token if present in response
    if (response.data.token) {
      this.saveToken(response.data.token);
    }

    return response.data;
  }

  static async getAllCarsForAdmin(): Promise<AdminCar[]> {
    const resp = await axios.get<AdminCar[]>(`${this.BASE_URL}/admin/cars`, {
      headers: this.getHeader(),
    });

    return resp.data;
  }

  static async getAllUsersForAdmin(): Promise<AdminCustomer[]> {
    const resp = await axios.get<AdminCustomer[]>(
      `${this.BASE_URL}/admin/users`,
      {
        headers: this.getHeader(),
      },
    );

    return resp.data;
  }

  static async deleteUser(id: string): Promise<void> {
    await axios.delete(`${this.BASE_URL}/admin/users/${id}`, {
      headers: this.getHeader(),
    });
  }

  static async getAllReservationsForAdmin(): Promise<AdminReservation[]> {
    const resp = await axios.get<AdminReservation[]>(
      `${this.BASE_URL}/admin/reservations`,
      {
        headers: this.getHeader(),
      },
    );

    return resp.data;
  }

  static async updateReservation(
    id: string,
    payload: { status?: string; paymentConfirmed?: boolean },
  ) {
    const response = await axios.put<AdminReservation>(
      `${this.BASE_URL}/admin/reservations/${id}`,
      payload,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }

  static async deleteCar(id: string): Promise<void> {
    await axios.delete(`${this.BASE_URL}/admin/cars/${id}`, {
      headers: this.getHeader(),
    });
  }

  static async getCarById(id: string): Promise<AdminCar> {
    const response = await axios.get<AdminCar>(
      `${this.BASE_URL}/admin/cars/${id}`,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }

  static async createCar(car: Omit<Car, "id">): Promise<AdminCar> {
    const response = await axios.post<AdminCar>(
      `${this.BASE_URL}/admin/cars`,
      car,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }

  static async updateCar(id: string, car: Omit<Car, "id">): Promise<AdminCar> {
    const response = await axios.put<AdminCar>(
      `${this.BASE_URL}/admin/cars/${id}`,
      car,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }
  static async checkCarAvailability(
    carId: string,
    startTimestamp: string,
    endTimestamp: string,
  ): Promise<boolean> {
    const response = await axios.get<{ available: boolean }>(
      `${this.BASE_URL}/cars/${carId}/availability`,
      {
        headers: this.getHeader(),
        params: { startTimestamp, endTimestamp },
      },
    );
    return response.data.available;
  }

  static async createPayment(payment: PaymentRequest): Promise<string> {
    const response = await axios.post<string>(
      `${this.BASE_URL}/payment`,
      payment,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }

  static async getAllReservations(): Promise<Reservation[]> {
    const resp = await axios.get<Reservation[]>(
      `${this.BASE_URL}/reservations`,
      {
        headers: this.getHeader(),
      },
    );

    return resp.data;
  }

  static async createTicket(ticket: CreateTicketRequest): Promise<Ticket> {
    const response = await axios.post<Ticket>(
      `${this.BASE_URL}/tickets`,
      ticket,
      {
        headers: this.getHeader(),
      },
    );

    return response.data;
  }

  static async getMyTickets(): Promise<Ticket[]> {
    const resp = await axios.get<Ticket[]>(`${this.BASE_URL}/tickets`, {
      headers: this.getHeader(),
    });

    return resp.data;
  }

  static async getAllTicketsForAdmin(): Promise<AdminTicket[]> {
    const resp = await axios.get<AdminTicket[]>(
      `${this.BASE_URL}/admin/tickets`,
      {
        headers: this.getHeader(),
      },
    );

    return resp.data;
  }
}
