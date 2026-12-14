import type { ReactNode } from "react";
import "./Layout.css";

interface LayoutProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ header, sidebar, children }: LayoutProps) {
  return (
    <div className="layout">
      <div className="layout__header">{header}</div>
      <div className="layout__body">
        <main className="layout__main">{children}</main>
        <aside className="layout__sidebar">{sidebar}</aside>
      </div>
    </div>
  );
}
