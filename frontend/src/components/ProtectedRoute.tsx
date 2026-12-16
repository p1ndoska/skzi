import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useGetMeQuery } from "@/app/services/authApi";
import { setUser } from "@/features/user/userSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export const ProtectedRoute = () => {
  const { token, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const location = useLocation();

  const { data: freshUser } = useGetMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (freshUser) {
      dispatch(setUser(freshUser));
    }
  }, [freshUser, dispatch]);

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  if ((user.mustChangePassword || user.passwordExpired) && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }
  return <Outlet />;
};
