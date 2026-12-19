import { NextRequest, NextResponse } from "next/server";
import { IntakeResultSchema } from "@/lib/intake-schema";
import { INTAKE_SYSTEM_PROMPT, buildIntakeUserPrompt } from "@/lib/prompts";
import {
  checkAndIncrementDailyIntakeCap,
  checkIpRateLimit,
} from "@/lib/rate-limit";

const MAX_DESCRIPTION_CHARS = 1500;
const INTAKE_RATE_LIMIT_PER_HOUR = 5;
const ONE_HOUR_MS = 60 * 60 * 1000;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, reason: "AI intake is not configured. Please use the manual form." },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    if (!checkIpRateLimit(`intake:${ip}`, INTAKE_RATE_LIMIT_PER_HOUR, ONE_HOUR_MS)) {
      return NextResponse.json(
        { ok: false, reason: "Rate limit exceeded (5 requests/hour). Please use the manual form." },
        { status: 429 }
      );
    }

    if (!checkAndIncrementDailyIntakeCap()) {
      return NextResponse.json(
        { ok: false, reason: "Daily AI intake capacity reached. Please use the manual form." },
        { status: 503 }
      );
    }

    const body = (await req.json().catch(() => null)) as { description?: unknown } | null;
    if (!body || typeof body.description !== "string") {
      return NextResponse.json(
        { ok: false, reason: "Please provide a workload description." },
        { status: 400 }
      );
    }

    const description = body.description.trim();
    if (!description) {
      return NextResponse.json(
        { ok: false, reason: "Workload description cannot be empty." },
        { status: 400 }
      );
    }
    if (description.length > MAX_DESCRIPTION_CHARS) {
      return NextResponse.json(
        {
          ok: false,
          reason: `Description must be ${MAX_DESCRIPTION_CHARS} characters or fewer.`,
        },
        { status: 400 }
      );
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: INTAKE_SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: buildIntakeUserPrompt(description) }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, reason: "AI intake service returned an error. Please use the manual form." },
        { status: 502 }
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        { ok: false, reason: "AI intake returned an empty response. Please use the manual form." },
        { status: 502 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { ok: false, reason: "AI intake returned invalid JSON. Please use the manual form." },
        { status: 502 }
      );
    }

    const validated = IntakeResultSchema.safeParse(parsedJson);
    if (!validated.success) {
      return NextResponse.json(
        { ok: false, reason: "AI intake output failed schema validation. Please use the manual form." },
        { status: 422 }
      );
    }

    return NextResponse.json({ ok: true, data: validated.data }, { status: 200 });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    return NextResponse.json(
      {
        ok: false,
        reason: isTimeout
          ? "AI intake timed out after 10 seconds. Please use the manual form."
          : "AI intake failed unexpectedly. Please use the manual form.",
      },
      { status: isTimeout ? 504 : 500 }
    );
  }
}
