import { Feed } from "./components/Feed";
import { Header } from "./components/Header";
import { posts } from "./data/seed";

function App() {
  return (
    <>
      <Header />
      <main>
        <Feed posts={posts} />
      </main>
    </>
  );
}

export default App;
