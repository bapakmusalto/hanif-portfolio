import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { aboutSchema, getAbout } from "@/lib/about";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageMode, saveCmsFile } from "@/lib/cms-storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    about: getAbout(),
    storage: getStorageMode(),
  });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = aboutSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const json = `${JSON.stringify(parsed.data, null, 2)}\n`;
    const result = await saveCmsFile(
      "content/about.json",
      json,
      "cms: update about content",
    );

    revalidatePath("/");
    revalidatePath("/about");

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save about";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
