import { Link, useParams } from "react-router";
import { Avatar } from "../components/Avatar";
import { Feed } from "../components/Feed";
import { Header } from "../components/Header";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../hooks/usePosts";
import "./ProfilePage.css";

export function ProfilePage() {
  const { username = "" } = useParams(); // string | undefined : valeur par défaut
  const { user: me } = useAuth();
  // Même query que le fil (["posts"]) : un post créé depuis le fil apparaît ici sans recharger.
  const { data: posts = [], isPending, error, refetch } = usePosts();

  // Valeurs dérivées : rien n'est stocké dans un useState
  const userPosts = posts
    .filter((p) => p.author.username === username)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  // Le backend ne cherche que par id : on lit le profil sur l'auteur d'un post,
  // ou sur l'utilisateur connecté s'il s'agit de son propre profil.
  const profile = userPosts[0]?.author ?? (me?.username === username ? me : null);
  const postCount = userPosts.length;
  const totalLikes = userPosts.reduce((sum, p) => sum + p.likes, 0);

  let content;
  if (isPending) {
    content = <p className="feed-status" aria-live="polite">Chargement…</p>;
  } else if (error) {
    content = (
      <div className="feed-status feed-status--error" role="alert">
        <p>Impossible de charger le profil : {error.message}</p>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => refetch()}>
          Réessayer
        </button>
      </div>
    );
  } else {
    content = (
      <>
        <section className="profile" aria-labelledby="profile-name">
          {profile && <Avatar user={profile} size={72} />}
          <div className="profile__meta">
            <h2 id="profile-name" className="profile__name">
              {profile?.displayName ?? `@${username}`}
            </h2>
            {profile && <p className="profile__handle">@{profile.username}</p>}
            {profile?.bio && <p className="profile__bio">{profile.bio}</p>}
            <p className="profile__stats">
              <span>
                <strong>{postCount}</strong> post{postCount > 1 ? "s" : ""}
              </span>
              <span>
                <strong>{totalLikes}</strong> like{totalLikes > 1 ? "s" : ""} reçu
                {totalLikes > 1 ? "s" : ""}
              </span>
            </p>
          </div>
        </section>
        <Feed
          posts={userPosts}
          currentUserId={me?.id}
          emptyMessage="Aucun post pour l'instant"
        />
      </>
    );
  }

  return (
    <Layout header={<Header />}>
      <p className="profile__back">
        <Link to="/feed">← Retour au fil</Link>
      </p>
      {content}
    </Layout>
  );
}
