import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { LoginResponse } from "../services/Types";
import ApiService from "../services/ApiService";

type UserContextType = {
  user: LoginResponse | null;
  isLoggedIn: boolean;
  login: (authData: LoginResponse) => void;
  logout: () => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse | null>(() => {
    // Initialize user from localStorage
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (error) {
        console.error("Failed to parse saved user:", error);
        localStorage.removeItem("user");
        return null;
      }
    }
    return null;
  });

  const login = (authData: LoginResponse) => {
    setUser(authData);
    localStorage.setItem("user", JSON.stringify(authData));
    if (authData.token) {
      localStorage.setItem("token", authData.token);
    }

    ApiService.saveIsAdmin(authData.isAdmin);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("isAdmin");
  };

  return (
    <UserContext.Provider value={{ user, isLoggedIn: !!user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
}
