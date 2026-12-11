import Hero from "@/components/hero";
import { PostsGrid } from "@/components/posts-grid";
import { StartHere } from "@/components/start-here";
import TitleHeader from "@/components/title-header";
import { START_HERE_SLUGS } from "@/data/start-here";
import { getAllPostsCached, getRecentPosts } from "@/lib/posts.server";
import type { Post, PostSummary } from "@/lib/posts.types";

export default async function Home() {
  const [filteredPosts, allPosts] = await Promise.all([
    getRecentPosts(),
    getAllPostsCached(),
  ]);

  // Los curados se resuelven contra el contenido real: un slug retirado no
  // rompe la home, y el test de datos avisa igual.
  const bySlug = new Map(allPosts.map((post) => [post.slug, post]));
  const startHere = START_HERE_SLUGS.map((slug) =>
    bySlug.get(slug),
  ).filter((post): post is Post => post !== undefined) satisfies PostSummary[];

  return (
    <>
      <Hero />
      <StartHere posts={startHere} />
      <TitleHeader
        title={"Últimos Posts"}
        description="Los artículos más recientes del blog"
      />
      <PostsGrid posts={filteredPosts} />
    </>
  );
}
