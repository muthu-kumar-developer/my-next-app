import ProjectList from "./ProjectList";
import CreatePostForm from "./CreatePostForm";
import { PrismaClient } from "@prisma/client";
import AuthButton from "./AuthButton";

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export default async function Page() {
  const posts = await prisma.post.findMany({
    include: { likes: true },
    orderBy: { id: 'desc' }, // 'desc' puts newest posts at the top!
  });

  const currentLikes = posts
    .filter((post) => post.likes !== null)
    .map((post) => post.id);

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* 1. Put the new form here */}
  <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">My Library</h1>
        <AuthButton />
      </div>

      <hr className="my-8" />

      {/* 2. Your existing list stays below */}
      <ProjectList projects={posts} initialLikes={currentLikes} />
    </div>
  );
}