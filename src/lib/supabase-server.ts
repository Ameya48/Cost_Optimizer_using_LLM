import { nanoid } from "nanoid";
import { OptimizationReport, WorkloadLineInput } from "@/lib/engine";

export interface SavedReportRecord {
  id: string;
  slug: string;
  workload: WorkloadLineInput[];
  results: OptimizationReport;
  created_at: string;
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/$/, ""), serviceKey };
}

export async function saveReport(
  workload: WorkloadLineInput[],
  results: OptimizationReport
): Promise<{ id: string; slug: string } | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const slug = nanoid(10);
  const res = await fetch(`${cfg.url}/rest/v1/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify({ slug, workload, results }),
  });

  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ id: string; slug: string }>;
  return rows[0] ?? null;
}

export async function getReportBySlug(
  slug: string
): Promise<SavedReportRecord | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const res = await fetch(
    `${cfg.url}/rest/v1/reports?slug=eq.${encodeURIComponent(slug)}&select=id,slug,workload,results,created_at&limit=1`,
    {
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  const rows = (await res.json()) as SavedReportRecord[];
  return rows[0] ?? null;
}

export async function saveLead(lead: {
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  reportId: string | null;
  alertOptIn: boolean;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;

  const res = await fetch(`${cfg.url}/rest/v1/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
    },
    body: JSON.stringify({
      email: lead.email,
      company: lead.company || null,
      role: lead.role || null,
      spend_band: lead.spendBand || null,
      report_id: lead.reportId,
      alert_opt_in: lead.alertOptIn,
    }),
  });

  return res.ok;
}
