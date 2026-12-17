import { Link } from "react-router";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import "./AuthPages.css";

// Bonus 3 : toute URL inconnue (route path="*")
export function NotFoundPage() {
  return (
    <Layout header={<Header />}>
      <section className="not-found">
        <h2 className="not-found__title">Page introuvable</h2>
        <p>Cette page n'existe pas ou a été déplacée.</p>
        <Link to="/feed">Retour au fil</Link>
      </section>
    </Layout>
  );
}
