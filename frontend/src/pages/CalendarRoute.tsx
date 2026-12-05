// @ts-nocheck
import { useLocation } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { usePermissions } from "./AdminDashboardLayout";
import { NCComponent, SCComponent } from "./ProfilePage";

export const iC = a => a.startsWith("/system-admin");

export const ProtectedRoute = ({
  children
}) => {
  const n = useLocation();
  const r = iC(n.pathname);
  const o = !!localStorage.getItem("admin");
  const c = !!localStorage.getItem("user");
  return r && !o ? <Navigate to="/login" state={{
    from: n
  }} replace={true} /> : !r && !c ? <Navigate to={o ? "/system-admin-dashboard" : "/login"} state={{
    from: n
  }} replace={true} /> : !r && localStorage.getItem("mustChangePassword") === "1" && n.pathname !== "/set-password" ? <Navigate to="/set-password" replace={true} /> : <>{children}</>;
};

export const CalendarRoute = () => usePermissions().can.edit_calendar ? <NCComponent /> : <SCComponent />;
