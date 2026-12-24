import { NextResponse } from "next/server";
import { generateSkill, hasApiKey } from "@/lib/claude";
import { DEMO_SKILL, rateLimit } from "@/lib/generator-fallback";
import { MAX_FIELD_LENGTH, taskValidationMessage } from "@/lib/task-validation";

export const runtime = "nodejs";

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optional(value: unknown): string | undefined {
  return text(value).slice(0, MAX_FIELD_LENGTH) || undefined;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("inte ett objekt");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  const task = text(body.task);
  const taskError = taskValidationMessage(task);
  if (taskError) {
    return NextResponse.json({ error: taskError }, { status: 400 });
  }

  // Saknas nyckel → demo-läge (sajten ska aldrig se trasig ut).
  if (!hasApiKey()) {
    return NextResponse.json({
      markdown: DEMO_SKILL,
      mode: "demo" as const,
      note: "Ingen API-nyckel är kopplad, så det här är alltid samma förinspelade exempel. Det ändras inte utifrån uppgiften du skrev. Med en nyckel genereras en skill utifrån just din text.",
    });
  }

  // Rate-limit per IP (best-effort skydd för den publika demon).
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "okänd";
  const { allowed } = rateLimit(ip);
  if (!allowed) {
    return NextResponse.json({
      markdown: DEMO_SKILL,
      mode: "demo" as const,
      note: "Du har nått gränsen för antal genereringar den här timmen. Här är samma förinspelade exempel oavsett uppgift — försök igen senare.",
    });
  }

  try {
    const markdown = await generateSkill({
      task,
      channel: optional(body.channel),
      tone: optional(body.tone),
      industry: optional(body.industry),
    });
    return NextResponse.json({ markdown, mode: "live" as const });
  } catch (err) {
    console.error("generateSkill failed:", err);
    return NextResponse.json(
      { error: "Något gick fel när skillen skulle genereras. Försök igen." },
      { status: 500 }
    );
  }
}
