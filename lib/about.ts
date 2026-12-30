import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const aboutSchema = z.object({
  headline: z.string().min(1),
  bio: z.array(z.string().min(1)).min(1),
  quickFacts: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
    }),
  ),
  principles: z.array(
    z.object({
      title: z.string().min(1),
      body: z.string().min(1),
    }),
  ),
  experience: z.array(
    z.object({
      role: z.string().min(1),
      org: z.string().min(1),
      period: z.string().min(1),
      note: z.string(),
    }),
  ),
});

export type AboutData = z.infer<typeof aboutSchema>;

const ABOUT_PATH = path.join(process.cwd(), "content", "about.json");

export function getAbout(): AboutData {
  const raw = fs.readFileSync(ABOUT_PATH, "utf8");
  const parsed = aboutSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    throw new Error(
      `Invalid content/about.json: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }
  return parsed.data;
}
