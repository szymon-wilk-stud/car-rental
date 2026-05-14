import { Navigate, useLocation } from "react-router-dom";
import ApiService from "./ApiService";
import type { ReactElement } from "react";

type AdminRouteProps = {
  element: ReactElement;
};

export function AdminRoute({ element }: AdminRouteProps): React.JSX.Element {
  const location = useLocation();

  return ApiService.isAdmin() ? (
    element
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
