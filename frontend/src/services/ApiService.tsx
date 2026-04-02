import axios from "axios";
import type { Car } from "./Car";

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
}
