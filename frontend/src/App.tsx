import { BrowserRouter, Route, Navigate, Routes } from "react-router-dom";
import { UserProvider } from "./context/UserContext";

import Footer from "./components/common/Footer";
import Header from "./components/common/Header";
import HomePage from "./components/home/HomePage";
import AboutPage from "./components/about/AboutPage";
import SearchPage from "./components/search/SearchPage";
import ReservationSummaryPage from "./components/reservation/ReservationSummaryPage";
import RegisterPage from "./components/auth/RegisterPage";
import LoginPage from "./components/auth/LoginPage";
import { AdminRoute, CustomerRoute } from "./services/Guard";
import AdminLayout from "./components/admin/AdminLayout";
import FleetPage from "./components/admin/FleetPage";
import AdminReservationsPage from "./components/admin/AdminReservationsPage";
import AdminCustomersPage from "./components/admin/AdminCustomersPage";
import AdminCarFormPage from "./components/admin/AdminCarFormPage";
import PaymentPage from "./components/reservation/PaymentPage";
import ReservationConfirmationPage from "./components/reservation/ReservationConfirmationPage";
import ReservationsHistoryPage from "./components/reservation/ReservationsHistoryPage";
import ReportIssuePage from "./components/issues/ReportIssuePage";

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <UserProvider>
        <Header />
        <Routes>
          <Route path="/home" element={<HomePage />}></Route>
          <Route path="/about" element={<AboutPage />}></Route>
          <Route path="/search" element={<SearchPage />}></Route>
          <Route
            path="/reservation-summary"
            element={<ReservationSummaryPage />}
          ></Route>

          <Route path="/register" element={<RegisterPage />}></Route>
          <Route path="/login" element={<LoginPage />}></Route>

          <Route
            path="/reservation-confirmation"
            element={<CustomerRoute element={<ReservationConfirmationPage />} />}
          />

          <Route path="/report-issue" element={<ReportIssuePage />} />

          {/* CUSTOMER ROUTES */}
          <Route
            path="/payment"
            element={<CustomerRoute element={<PaymentPage />} />}
          ></Route>
          <Route
            path="/reservations-history"
            element={<CustomerRoute element={<ReservationsHistoryPage />} />}
          ></Route>

          {/* ADMIN ROUTES */}
          <Route
            path="/admin"
            element={<AdminRoute element={<AdminLayout />} />}
          >
            <Route index element={<Navigate to="fleet" replace />} />
            <Route path="fleet" element={<FleetPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route
              path="reports"
              element={
                <div className="py-4">
                  <h4>Zgłoszenia</h4>
                  <p className="text-muted">
                    Sekcja zgłoszeń jest w przygotowaniu.
                  </p>
                </div>
              }
            />
            <Route path="fleet/new" element={<AdminCarFormPage />} />
            <Route path="fleet/edit/:id" element={<AdminCarFormPage />} />
          </Route>

          <Route path="*" element={<Navigate to={"/home"} />} />
        </Routes>
        <Footer />
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
