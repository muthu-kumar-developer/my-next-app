"use server";

import { revalidatePath } from "next/cache";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// --- 1. The Missing Function: CreatePost ---
export async function CreatePost(prevState: any, formData: FormData) {
  // Get the raw data from the form
  const title = formData.get("title") as string;
  const body = formData.get("body") as string;

  // Simple Validation: Check if fields are empty
  const errors: { title?: string; body?: string } = {};

  if (!title || title.trim() === "") {
    errors.title = "Title is required";
  }
  if (!body || body.trim() === "") {
    errors.body = "Content is required";
  }

  // If there are errors, stop and return them to the form
  if (Object.keys(errors).length > 0) {
    return {
      message: "Validation failed",
      errors: errors,
    };
  }

  try {
    // throw new Error("Simulated Database Crash!");
    // Save to the Database
    await prisma.post.create({
      data: {
        title,
        body,
      },
    });

    // Refresh the page data so the server sends the new list
    // (I fixed the typo here too!)
    revalidatePath("/library");

    return { message: "Success", errors: {} };
  } catch (e) {
    console.error(e);
    return {
      message: "Database Error: Failed to create post",
      errors: {},
    };
  }
}

// --- 2. The Existing Function: LikePost ---
export async function LikePost(postId: number) {
  console.log(`Saving to Postgres for post ${postId}...`);

  const existingLike = await prisma.like.findUnique({
    where: { postId: postId },
  });

  if (existingLike) {
    await prisma.like.delete({
      where: { postId: postId },
    });
    console.log("Removed like from DB");
  } else {
    await prisma.like.create({
      data: {
        postId: postId,
      },
    });
    console.log("Saved new like to DB");
  }

  revalidatePath("/library");
}

export async function DeletePost(postId: number) {
  try {
    await prisma.post.delete({
      where: { id: postId },
    });

    revalidatePath("/library");
    return { message: "Deleted" };
  } catch (e) {
    return { message: "Failed to delete" };
  }
}
