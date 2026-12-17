import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import type { Location } from "react-router";
import { useAuth } from "../context/AuthContext";

// E3 : /login et /register sont réservées aux visiteurs non connectés.
// Un utilisateur connecté est renvoyé vers la page qu'il demandait (ou /feed).
export function GuestRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  // Après inscription, on arrive toujours sur le fil (E1).
  const from = location.pathname === "/login"
    ? ((location.state as { from?: Location } | null)?.from?.pathname ?? "/feed")
    : "/feed";

  if (status === "loading") return <p className="feed-status">Vérification de la session…</p>;
  if (status === "authed") return <Navigate to={from} replace />;
  return children;
}
