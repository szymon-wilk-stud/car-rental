import { Navigate, useLocation } from "react-router-dom";
import type { ReactElement } from "react";
import { useUser } from "../context/UserContext";

type AdminRouteProps = {
  element: ReactElement;
};
type CustomerRouteProps = {
  element: ReactElement;
};

export const CustomerRoute = ({
  element,
}: CustomerRouteProps): React.JSX.Element => {
  const location = useLocation();
  const { isLoggedIn, user } = useUser();

  return isLoggedIn && !user?.isAdmin ? (
    element
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

export function AdminRoute({ element }: AdminRouteProps): React.JSX.Element {
  const location = useLocation();
  const { isLoggedIn, user } = useUser();

  return isLoggedIn && user?.isAdmin ? (
    element
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
