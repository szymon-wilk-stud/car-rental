import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import { useUser } from "../../context/UserContext";
import ApiService from "../../services/ApiService";
import type { UserRegisterRequest } from "../../services/Types";
import type { UserRegisterResponse } from "../../services/Types";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  drivingLicense: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  drivingLicense?: string;
  password?: string;
  confirmPassword?: string;
};

function RegisterForm(): React.JSX.Element {
  const navigate = useNavigate();
  const { login } = useUser();
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    dateOfBirth: "",
    drivingLicense: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const validateField = (
    name: keyof FormData,
    value: string,
    currentFormData: FormData,
  ): string => {
    switch (name) {
      case "firstName":
        if (!value.trim()) return "Imię jest wymagane.";
        if (value.trim().length < 2)
          return "Imię musi mieć co najmniej 2 znaki.";
        return "";

      case "lastName":
        if (!value.trim()) return "Nazwisko jest wymagane.";
        if (value.trim().length < 2)
          return "Nazwisko musi mieć co najmniej 2 znaki.";
        return "";

      case "email":
        if (!value.trim()) return "Email jest wymagany.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Podaj poprawny adres email.";
        return "";

      case "dateOfBirth":
        if (!value) return "Data urodzenia jest wymagana.";

        const today = new Date();
        const birth = new Date(value);
        if (birth > today) {
          return "Data urodzenia nie może być z przyszłości.";
        }

        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birth.getDate())
        ) {
          age--;
        }

        if (age < 18) return "Musisz mieć co najmniej 18 lat.";
        return "";

      case "drivingLicense":
        if (!value) return "Wybierz odpowiedź.";
        if (value === "nie")
          return "Do rejestracji wymagane jest posiadanie prawa jazdy.";
        return "";

      case "password":
        if (!value) return "Hasło jest wymagane.";
        if (value.length < 8) return "Hasło musi mieć co najmniej 8 znaków.";
        if (!/(?=.*[A-Z])/.test(value))
          return "Hasło musi zawierać co najmniej jedną wielką literę.";
        if (!/(?=.*[a-z])/.test(value))
          return "Hasło musi zawierać co najmniej jedną małą literę.";
        if (!/(?=.*\d)/.test(value))
          return "Hasło musi zawierać co najmniej jedną cyfrę.";
        return "";

      case "confirmPassword":
        if (!value) return "Potwierdzenie hasła jest wymagane.";
        if (value !== currentFormData.password)
          return "Hasła nie są takie same.";
        return "";

      default:
        return "";
    }
  };

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
      const error = validateField(key, formData[key], formData);
      if (error) {
        newErrors[key] = error;
      }
    });

    return newErrors;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const fieldName = e.target.name as keyof FormData;
    const fieldValue = e.target.value;

    const updatedFormData: FormData = {
      ...formData,
      [fieldName]: fieldValue,
    };

    setFormData(updatedFormData);

    setErrors((prev) => ({
      ...prev,
      [fieldName]: validateField(fieldName, fieldValue, updatedFormData),
      ...(fieldName === "password" && {
        confirmPassword: validateField(
          "confirmPassword",
          updatedFormData.confirmPassword,
          updatedFormData,
        ),
      }),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const registrationData: UserRegisterRequest = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      dateOfBirth: formData.dateOfBirth,
      drivingLicense: formData.drivingLicense === "tak",
    };

    try {
      const response: UserRegisterResponse =
        await ApiService.registerUser(registrationData);
      console.log("Użytkownik zapisany:", response);

      // Log in the user immediately after registration
      login(response);

      // Clear form
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        dateOfBirth: "",
        drivingLicense: "",
        password: "",
        confirmPassword: "",
      });

      setErrors({});

      navigate("/home");
    } catch (error: any) {
      console.error("Błąd rejestracji:", error);
      if (error.response?.status === 409) {
        setErrors({
          email: error.response.data.email,
        });
      } else {
        alert("Wystąpił błąd podczas rejestracji.");
      }
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div
        className="card shadow-sm border-0 rounded-4 p-4"
        style={{ width: "100%", maxWidth: "420px" }}
      >
        <div className="text-center mb-4">
          <div
            className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
            style={{
              width: "56px",
              height: "56px",
              backgroundColor: "#fff3ee",
              fontSize: "24px",
            }}
          >
            <FaUser size={24} />
          </div>

          <h3 className="fw-bold mb-1">Załóż konto</h3>
          <p className="text-muted small mb-0">
            Wypełnij formularz, aby stworzyć nowe konto
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate autoComplete="off">
          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label htmlFor="firstName" className="form-label small">
                Imię
              </label>
              <input
                type="text"
                className={`form-control ${errors.firstName ? "is-invalid" : ""}`}
                id="firstName"
                name="firstName"
                placeholder="Twoje imię"
                value={formData.firstName}
                onChange={handleChange}
              />
              {errors.firstName && (
                <div className="invalid-feedback">{errors.firstName}</div>
              )}
            </div>

            <div className="col-md-6">
              <label htmlFor="lastName" className="form-label small">
                Nazwisko
              </label>
              <input
                type="text"
                className={`form-control ${errors.lastName ? "is-invalid" : ""}`}
                id="lastName"
                name="lastName"
                placeholder="Twoje nazwisko"
                value={formData.lastName}
                onChange={handleChange}
              />
              {errors.lastName && (
                <div className="invalid-feedback">{errors.lastName}</div>
              )}
            </div>
          </div>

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

          <div className="mb-3">
            <label htmlFor="dateOfBirth" className="form-label small">
              Data urodzenia
            </label>
            <input
              type="date"
              className={`form-control ${errors.dateOfBirth ? "is-invalid" : ""}`}
              id="dateOfBirth"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
            />
            {errors.dateOfBirth && (
              <div className="invalid-feedback">{errors.dateOfBirth}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="drivingLicense" className="form-label small">
              Czy posiadasz prawo jazdy?
            </label>
            <select
              className={`form-select ${errors.drivingLicense ? "is-invalid" : ""}`}
              id="drivingLicense"
              name="drivingLicense"
              value={formData.drivingLicense}
              onChange={handleChange}
            >
              <option value="">Wybierz odpowiedź</option>
              <option value="tak">Tak</option>
              <option value="nie">Nie</option>
            </select>
            {errors.drivingLicense && (
              <div className="invalid-feedback">{errors.drivingLicense}</div>
            )}
          </div>

          <div className="mb-3">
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
            {errors.password ? (
              <div className="invalid-feedback">{errors.password}</div>
            ) : (
              <div className="form-text">
                Hasło powinno mieć co najmniej 8 znaków.
              </div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="form-label small">
              Potwierdź hasło
            </label>
            <input
              type="password"
              className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Powtórz hasło"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && (
              <div className="invalid-feedback">{errors.confirmPassword}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn w-100 text-white fw-semibold"
            style={{ backgroundColor: "#ff6b35" }}
          >
            Zarejestruj się
          </button>

          <p className="text-center text-muted small mt-3 mb-0">
            Masz już konto? <Link to="/login">Zaloguj się</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RegisterForm;
