import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import ApiService from "../../services/ApiService";
import "./Auth.css";
import type { LoginRequest, LoginResponse } from "../../services/Types";

/**
 * BACKEND REQUIRED: POST /api/users/login
 * Request: { email: string, password: string }
 * Response: { id, firstName, lastName, email, dateOfBirth, drivingLicense, isAdmin }
 * Errors: 401 (invalid credentials), 400 (bad request)
 */

type FormData = {
  email: string;
  password: string;
};

type FormErrors = {
  email?: string;
  password?: string;
};

const ADMIN_PATH_PREFIX = "/admin";
const CUSTOMER_ONLY_PATHS = [
  "/payment",
  "/reservation-confirmation",
  "/reservations-history",
];

function getPostLoginRedirectPath(
  redirectPath: string,
  isAdmin: boolean,
): string {
  if (redirectPath === "/login" || redirectPath === "/register") {
    return "/home";
  }

  if (!isAdmin && redirectPath.startsWith(ADMIN_PATH_PREFIX)) {
    return "/home";
  }

  if (isAdmin && CUSTOMER_ONLY_PATHS.includes(redirectPath)) {
    return "/admin";
  }

  return redirectPath;
}

function LoginPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { state } = useLocation();
  const redirectPath = state?.from?.pathname || "/home";
  const redirectState = state?.from?.state;
  const { login } = useUser();
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateField = (name: keyof FormData, value: string): string => {
    switch (name) {
      case "email":
        if (!value.trim()) return "Email jest wymagany.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Podaj poprawny adres email.";
        return "";

      case "password":
        if (!value) return "Hasło jest wymagane.";
        return "";

      default:
        return "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    const error = validateField(name as keyof FormData, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newErrors: FormErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(
        key as keyof FormData,
        formData[key as keyof FormData],
      );
      if (error) newErrors[key as keyof FormErrors] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      const loginData: LoginRequest = {
        email: formData.email,
        password: formData.password,
      };

      const userData: LoginResponse = await ApiService.loginUser(loginData);

      console.log("Login response:", userData);
      login(userData);
      console.log("Login successful:", userData);
      navigate(getPostLoginRedirectPath(redirectPath, userData.isAdmin), {
        replace: true,
        state: redirectState,
      });
    } catch (error: unknown) {
      const apiError = error as {
        response?: { status?: number };
        message?: string;
      };
      console.error("Login failed:", error);
      console.error("Error response:", apiError.response);
      console.error("Error message:", apiError.message);
      if (apiError.response?.status === 401) {
        setErrors({ email: "Nieprawidłowy email lub hasło." });
      } else if (apiError.response?.status === 400) {
        setErrors({ email: "Wypełnij wszystkie wymagane pola." });
      } else {
        setErrors({
          email: "Wystąpił błąd podczas logowania. Spróbuj ponownie.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div
        className="card shadow-sm border-0 rounded-4 p-4"
        style={{ width: "100%", maxWidth: "420px" }}
      >
        <div className="text-center mb-4">
          <h3 className="fw-bold mb-1">Zaloguj się</h3>
          <p className="text-muted small mb-0">
            Podaj swoje dane, aby się zalogować
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate autoComplete="off">
          <div className="mb-3">
            <label htmlFor="email" className="form-label small">
              Email
            </label>
            <input
              type="email"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              id="email"
              name="email"
              placeholder="twoj@email.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email}</div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label small">
              Hasło
            </label>
            <input
              type="password"
              className={`form-control ${errors.password ? "is-invalid" : ""}`}
              id="password"
              name="password"
              placeholder="Wprowadź hasło"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn w-100 text-white fw-semibold py-2 btn-submit-orange"
            style={{ backgroundColor: "#ff6b35", fontSize: "1rem" }}
            disabled={isLoading}
          >
            {isLoading ? "Logowanie..." : "Zaloguj się"}
          </button>

          <p className="text-center text-muted small mt-3 mb-0">
            Nie masz konta? <Link to="/register">Zarejestruj się</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
