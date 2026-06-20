// DEMO ONLY — hardcoded admin credentials. Swap for real auth before production.
export const ADMIN_EMAIL = "admin@zentroverse.in";
export const ADMIN_PASSWORD = "Zentro@2026";
export const ADMIN_TOKEN = "ZV-ADMIN-2026-DEMO";

const KEY = "zv_admin_session";

export const adminLogin = (email: string, password: string) => {
  if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    sessionStorage.setItem(KEY, "1");
    return true;
  }
  return false;
};

export const adminLogout = () => sessionStorage.removeItem(KEY);
export const isAdminAuthed = () => sessionStorage.getItem(KEY) === "1";
