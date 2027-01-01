import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const shippedItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  product: z.enum(["Komtim", "Komlabs", "Komerce"]),
  status: z.enum(["Shipped", "Scoped"]),
  surface: z.string().min(1),
  quarter: z.string().min(1),
  oneLiner: z.string().min(1),
  detail: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

export type ShippedItem = z.infer<typeof shippedItemSchema>;

const shippedListSchema = z.array(shippedItemSchema);

const SHIPPED_PATH = path.join(process.cwd(), "content", "shipped.json");

export function getShippedLog(): ShippedItem[] {
  if (!fs.existsSync(SHIPPED_PATH)) return [];
  const raw = fs.readFileSync(SHIPPED_PATH, "utf8");
  const parsed = shippedListSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    throw new Error(
      `Invalid content/shipped.json: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }
  return parsed.data;
}
