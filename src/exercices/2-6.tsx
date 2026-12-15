function Badge({ count }: { count: number }) {
  return <span>{count}</span>;
}

// 2.6 — Toujours mettre un vrai booléen à gauche de && pour éviter d'afficher « 0 »
export function NotificationBadge({ count }: { count: number }) {
  return <>{count > 0 && <Badge count={count} />}</>;
}
