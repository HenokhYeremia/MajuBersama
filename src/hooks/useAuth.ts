import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export type AdminUser = { email: string };

export function useAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: AdminUser | null }>("auth&action=session").then((response) => {
      if (!active) return;
      setUser(response.data?.user ?? null);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return { loading, session: user ? { user } : null, user };
}

export function loginAdmin(email: string, password: string) {
  return apiRequest<{ user: AdminUser }>("auth&action=login", { method: "POST", body: { email, password } });
}

export function logoutAdmin() {
  return apiRequest<null>("auth&action=logout", { method: "POST" });
}
