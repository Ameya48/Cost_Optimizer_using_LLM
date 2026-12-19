import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { saveLead, saveReport } from "@/lib/supabase-server";
import { OptimizationReport, WorkloadLineInput } from "@/lib/engine";

const LeadRequestSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.string().max(60).optional(),
  alertOptIn: z.boolean().optional().default(false),
  website: z.string().optional(), // honeypot
  workload: z.array(z.unknown()).optional(),
  results: z.unknown().optional(),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkIpRateLimit(`leads:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, reason: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, reason: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    );
  }

  // Honeypot check: silently succeed without saving/sending
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, slug: null }, { status: 200 });
  }

  let savedReport: { id: string; slug: string } | null = null;
  if (parsed.data.workload && parsed.data.results) {
    savedReport = await saveReport(
      parsed.data.workload as WorkloadLineInput[],
      parsed.data.results as OptimizationReport
    );
  }

  await saveLead({
    email: parsed.data.email,
    company: parsed.data.company,
    role: parsed.data.role,
    spendBand: parsed.data.spendBand,
    reportId: savedReport?.id ?? null,
    alertOptIn: parsed.data.alertOptIn,
  });

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
  const reportUrl = savedReport ? `${baseUrl}/r/${savedReport.slug}` : baseUrl;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const resend = new Resend(resendKey);
    await resend.emails
      .send({
        from: "Meterline <onboarding@resend.dev>",
        to: parsed.data.email,
        subject: "Your Meterline LLM Cost Report",
        text: `Here is your Meterline LLM Cost Optimization report:\n\n${reportUrl}\n\nThank you for using Meterline.`,
      })
      .catch(() => {
        // Do not fail lead capture if unverified domain / Resend sandbox rejects recipient
      });
  }

  return NextResponse.json(
    { ok: true, slug: savedReport?.slug ?? null, reportUrl },
    { status: 200 }
  );
}
