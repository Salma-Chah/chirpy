import "./Header.css";

interface HeaderProps {
  followingCount: number;
}

export function Header({ followingCount }: HeaderProps) {
  return (
    <div className="header">
      <span className="header__logo" aria-hidden="true">C</span>
      <div>
        <h1 className="header__title">Chirpy</h1>
        <p className="header__tagline">
          {followingCount === 0
            ? "Vous ne suivez encore personne."
            : `Vous suivez ${followingCount} compte${followingCount > 1 ? "s" : ""}.`}
        </p>
      </div>
    </div>
  );
}
