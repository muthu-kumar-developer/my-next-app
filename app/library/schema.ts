// app/library/schema.ts
import { z } from "zod";

// This is our "Checklist"
export const createPostSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 chars long" }),
  body: z.string().min(10, { message: "Body must be at least 10 chars long" }),
});