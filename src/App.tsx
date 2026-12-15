import { useState } from "react";
import { Feed } from "./components/Feed";
import { FeedToolbar } from "./components/FeedToolbar";
import { Header } from "./components/Header";
import { Layout } from "./components/Layout";
import { NewPostForm } from "./components/NewPostForm";
import { SuggestionList } from "./components/SuggestionList";
import { currentUser, posts as initialPosts, users } from "./data/seed";
import type { Post, SortMode } from "./types";

function App() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [followedIds, setFollowedIds] = useState<string[]>([]);

  function toggleLike(postId: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
            }
          : p,
      ),
    );
  }

  function handleCreate(content: string) {
    const newPost: Post = {
      id: crypto.randomUUID(),
      author: currentUser,
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      likedByMe: false,
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  function handleDelete(postId: string) {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }

  function toggleFollow(userId: string) {
    setFollowedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visiblePosts = posts
    .filter((p) => p.content.toLowerCase().includes(normalizedQuery))
    .toSorted((a, b) =>
      sortMode === "popular"
        ? b.likes - a.likes
        : b.createdAt.localeCompare(a.createdAt),
    );

  const followedCount = followedIds.length;

  return (
    <Layout
      header={<Header followedCount={followedCount} />}
      sidebar={
        <SuggestionList
          users={users}
          followedIds={followedIds}
          onToggleFollow={toggleFollow}
        />
      }
    >
      <NewPostForm onCreate={handleCreate} />
      <FeedToolbar
        query={query}
        onQueryChange={setQuery}
        sortMode={sortMode}
        onSortModeChange={setSortMode}
      />
      <Feed
        posts={visiblePosts}
        currentUserId={currentUser.id}
        query={query}
        onToggleLike={toggleLike}
        onDelete={handleDelete}
      />
    </Layout>
  );
}

export default App;
