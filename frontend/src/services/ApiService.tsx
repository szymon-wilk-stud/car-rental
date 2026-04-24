import axios from "axios";
import type { Car } from "./Car";
import type { UserRegisterRequest } from "./UserRegisterRequest";
import type { UserRegisterResponse } from "./UserRegisterResponse";
import type { LoginRequest, LoginResponse } from "./LoginRequest";

export default class ApiService {
  static BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

  static saveToken(token: string): void {
    localStorage.setItem("token", token);
  }
  static getToken() {
    return localStorage.getItem("token");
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

  static async registerUser(
    registrationData: UserRegisterRequest,
  ): Promise<UserRegisterResponse> {
    const response = await axios.post<UserRegisterResponse>(
      `${this.BASE_URL}/users`,
      registrationData,
    );

    return response.data;
  }

  static async loginUser(
    loginData: LoginRequest,
  ): Promise<LoginResponse> {
    const response = await axios.post<LoginResponse>(
      `${this.BASE_URL}/users/login`,
      loginData,
      {
        headers: this.getHeader(),
      }
    );

    // Save token if present in response
    if (response.data.token) {
      this.saveToken(response.data.token);
    }

    return response.data;
  }
}
