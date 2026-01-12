// app/library/ProjectList.tsx
"use client";

import { Poppins } from "next/font/google";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { LikePost, DeletePost } from "./action";
import CreatePostForm from "./CreatePostForm"; // 1. Import the Form

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export default function ProjectList({
  projects,
  initialLikes,
}: {
  projects: any[];
  initialLikes: number[];
}) {
  const checkIsLiked = (postId: number, likesList: number[]) => {
    return likesList.includes(postId);
  };

  const [isPending, startTransition] = useTransition();

  // Optimistic Likes
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    initialLikes,
    (currentLikes, newPostId: number) => {
      return currentLikes.includes(newPostId)
        ? currentLikes.filter((id) => id !== newPostId)
        : [...currentLikes, newPostId];
    }
  );

  // Optimistic Projects (The "Sketchpad")
  // The Upgraded Optimistic Logic
  const [optimisticProjects, setOptimisticProjects] = useOptimistic(
    projects,
    (currentProjects, action: { type: string; payload: any }) => {
      if (action.type === "add") {
        // Job 1: Add to top
        return [action.payload, ...currentProjects];
      } else if (action.type === "delete") {
        // Job 2: Filter it out
        return currentProjects.filter((p) => p.id !== action.payload);
      }
      return currentProjects;
    }
  );

  // Helper function to keep the Form happy
  const handleAddOptimistic = (newPost: any) => {
    setOptimisticProjects({ type: "add", payload: newPost });
  };
  return (
    <div className="p-28">
      <Link href="/">
        <button className="border py-2 font-bold text-sm cursor-pointer px-5 rounded-2xl active:bg-slate-700 active:text-white mb-11">
          Back
        </button>
      </Link>

      {/* 2. Display the Form and pass the tool down */}
      <div className="mb-8">
        <CreatePostForm onAddOptimistic={handleAddOptimistic} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {optimisticProjects.map((p) => {
          const isLiked = checkIsLiked(p.id, optimisticLikes);

          return (
            <div key={p.id} className="border rounded p-3">
              <div className={poppins.className}>
                <h2 className="font-semibold">{p.title}</h2>
                <p className="text-sm text-slate-600">{p.body}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className={`mt-3 px-3 py-1 rounded text-sm border ${
                    isLiked
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-gray-100 border-gray-300"
                  }`}
                  disabled={isPending}
                  onClick={() => {
                    startTransition(async () => {
                      addOptimisticLike(p.id);
                      try {
                        await LikePost(p.id);
                      } catch (e) {
                        alert("Failed to save like");
                      }
                    });
                  }}
                >
                  {isLiked ? "❤️ Liked" : "🤍 Like"}
                </button>
                <button
                  className="text-red-500 text-sm hover:underline"
                  onClick={async () => {
                    const confirmDelete = confirm("Are you sure?");
                    if (!confirmDelete) return;

                    // 1. Optimistic Update (Vanish instantly!)
                    startTransition(() => {
                      setOptimisticProjects({ type: "delete", payload: p.id });
                    });

                    // 2. Server Action (Delete from DB)
                    try {
                      await DeletePost(p.id);
                    } catch (e) {
                      alert("Failed to delete");
                    }
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
