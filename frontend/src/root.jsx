import { AdminApp } from "./pages/Admin";
import { SiteApp } from "./pages/Home";
import { LoginScreen } from "./pages/Login";

export function normalizePath() {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

export function Root() {
  const path = normalizePath();
  return path === "/login" ? <LoginScreen /> : path === "/admin" ? <AdminApp /> : <SiteApp />;
}
