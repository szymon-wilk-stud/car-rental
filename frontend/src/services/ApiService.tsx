import axios from "axios";
import type { Car } from "./Car";
import type { UserRegisterRequest } from "./UserRegisterRequest";
import type { UserRegisterResponse } from "./UserRegisterResponse";

export default class ApiService {
  static BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

  static getHeader(): Record<string, string> {
    return {
      "Content-Type": "application/json",
    };
  }

  static async getAllCars(): Promise<Car[]> {
    const resp = await axios.get<Car[]>(`${this.BASE_URL}/cars`, {
      headers: this.getHeader(),
    });
    return resp.data;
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
}
