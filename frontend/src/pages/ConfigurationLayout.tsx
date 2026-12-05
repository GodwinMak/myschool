// @ts-nocheck
import { useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { Navigate } from "react-router-dom";

export const rn = ["/configuration", "/configuration/class-fees", "/configuration/grading-scale", "/configuration/finish"];

export const ck = () => {
  try {
    const a = localStorage.getItem("configProgress");
    return a ? JSON.parse(a) : {};
  } catch {
    return {};
  }
};

export const dk = (a, n) => !n || !a.school ? rn[0] : a.classFees ? a.grading ? rn[3] : rn[2] : rn[1];

export const uk = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.school?.setup_completed === true;
  } catch {
    return false;
  }
};

export const ConfigurationLayout = () => {
  const a = useLocation();
  if (uk() && localStorage.getItem("school")) {
    return <Outlet />;
  }
  const n = ck();
  const o = !!localStorage.getItem("school");
  const c = dk(n, o);
  const m = rn.findIndex(x => a.pathname.startsWith(x));
  const h = rn.indexOf(c);
  return m === -1 ? <Outlet /> : m > h ? <Navigate to={c} replace={true} /> : <Outlet />;
};
