import type { ReactNode } from "react";
import "./Layout.css";

interface LayoutProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode; // le contenu principal
}

// Layout ne connaît ni Header, ni Feed, ni la barre latérale :
// il place ce qu'on lui donne dans trois zones (slots).
export function Layout({ header, sidebar, children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="layout__header">{header}</header>
      <main className="layout__main">{children}</main>
      <aside className="layout__sidebar">{sidebar}</aside>
    </div>
  );
}
