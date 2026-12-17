import { createContext, useContext } from "react";
import type { User } from "../types";

export type AuthState =
  | { status: "loading" } // un token existe, on vérifie auprès du serveur
  | { status: "anon" }
  | { status: "authed"; user: User };

export type AuthAction = { type: "login"; user: User } | { type: "logout" };

export interface AuthValue {
  status: AuthState["status"];
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
