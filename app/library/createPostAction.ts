// app/library/createPostAction.ts
'use server';

import { revalidatePath } from "next/cache";
import { PrismaClient } from "@prisma/client";
import { createPostSchema } from "./schema";

const prisma = new PrismaClient();

// We add 'prevState' here. We don't use it, but React needs it to be there!
export async function createPost(prevState: any, formData: FormData) {
  // 1. Extract data from the form
  const rawData = {
    title: formData.get("title"),
    body: formData.get("body"),
  };

  // 2. The Zod Check (The Bouncer) 🛑
  // safeParse returns "success: true" or "success: false"
  const result = createPostSchema.safeParse(rawData);

  if (!result.success) {
    // If validation fails, return the errors to the frontend
    console.log("Validation Failed:", result.error.flatten());
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  // 3. If we pass the check, SAVE to Database ✅
  console.log("Validation Passed! Saving...");
  await prisma.post.create({
    data: {
      title: result.data.title,
      body: result.data.body,
    },
  });

  // 4. Refresh the page so the new post appears
  revalidatePath('/library');
  return { success: true };
}