"use server";

import { revalidatePath } from "next/cache";
import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";

const prisma = new PrismaClient();

export type State = {
  message: string;
  errors: {
    title?: string;
    body?: string;
  };
};

// --- 1. CreatePost ---
export async function CreatePost(
  prevState: State,
  formData: FormData
): Promise<State> {
  const session = await auth();
  if (!session || !session.user) {
    return {
      message: "You must be logged in to create a post!",
      errors: {},
    };
  }

  const title = String(formData.get("title") ?? "");
  const body = String(formData.get("body") ?? "");

  const errors: State["errors"] = {};

  if (!title.trim()) errors.title = "Title is required";
  if (!body.trim()) errors.body = "Content is required";

  if (Object.keys(errors).length > 0) {
    return {
      message: "Validation failed",
      errors,
    };
  }

  try {
    await prisma.post.create({
      data: {
        title,
        body,
        author: {
          connect: { email: session.user.email! },
        },
      },
    });

    revalidatePath("/library");

    return {
      message: "Success",
      errors: {},
    };
  } catch (err) {
    console.error(err);
    return {
      message: "Database error: Failed to create post",
      errors: {},
    };
  }
}

// --- 2. LikePost ---
export async function LikePost(postId: number) {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    return { message: "You must be logged in to like posts!" };
  }

  const userId = session.user.id;

  const existingLike = await prisma.like.findUnique({
    where: {
      postId_userId: {
        postId,
        userId,
      },
    },
  });

  if (existingLike) {
    await prisma.like.delete({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });
  } else {
    await prisma.like.create({
      data: {
        postId,
        userId,
      },
    });
  }

  revalidatePath("/library");
}

// --- 3. DeletePost ---
export async function DeletePost(postId: number) {
  const session = await auth();

  if (!session || !session.user || !session.user.email) {
    return { message: "Unauthorized" };
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { author: true },
  });

  if (!post) {
    return { message: "Post not found" };
  }

  if (post.author?.email !== session.user.email) {
    return { message: "⚠️ You can only delete your own posts!" };
  }

  try {
    await prisma.post.delete({
      where: { id: postId },
    });

    revalidatePath("/library");

    return { message: "Deleted" };
  } catch (e) {
    return { message: "Database Error" };
  }
}
