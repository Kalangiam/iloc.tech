"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { connectDb, hasDatabase } from "@/server/db/connect";
import { Enquiry } from "@/server/db/models/enquiry";
import { enquiryServices } from "@/config/services";

export type EnquiryState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "organization" | "service" | "description" | "budget", string>>;
};

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: z.string().trim().max(30).regex(/^[0-9+()\-.\s]*$/, "Enter a valid phone number").optional(),
  organization: z.string().trim().max(160).optional(),
  service: z.enum(enquiryServices as [string, ...string[]], { message: "Choose a service" }),
  description: z.string().trim().min(20, "Please describe your project (at least 20 characters)").max(4000),
  budget: z.string().trim().max(60).optional(),
  ref: z.string().trim().regex(/^[a-z0-9-]*$/).max(100).optional(),
});

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Honeypot: real users never fill this hidden field. Pretend success so bots learn nothing.
  if (String(form.get("website") ?? "") !== "") return { ok: true, message: "Thank you. We will be in touch." };

  if (!hasDatabase) return { ok: false, message: "Enquiries are temporarily unavailable. Please try again later." };

  const val = (k: string) => String(form.get(k) ?? "");
  const raw = {
    // Required fields stay strings so empty input yields the friendly messages below.
    name: val("name"),
    email: val("email"),
    service: val("service"),
    description: val("description"),
    // Optional fields: empty means "not provided".
    phone: val("phone") || undefined,
    organization: val("organization") || undefined,
    budget: val("budget") || undefined,
    ref: val("ref") || undefined,
  };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: NonNullable<EnquiryState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<EnquiryState["fieldErrors"]>;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Please correct the highlighted fields.", fieldErrors };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`${process.env.IP_HASH_SALT ?? ""}:${ip}`).digest("hex");

  try {
    await connectDb();
    const recent = await Enquiry.countDocuments({ ipHash, createdAt: { $gte: new Date(Date.now() - WINDOW_MS) } });
    if (recent >= MAX_PER_WINDOW) return { ok: false, message: "Too many enquiries from your network. Please try again later." };
    await Enquiry.create({ ...parsed.data, ipHash });
  } catch (err) {
    console.error("enquiry save failed", err);
    return { ok: false, message: "Something went wrong saving your enquiry. Please try again." };
  }
  // TODO(Phase 4+): send confirmation + admin notification email via the Mailer interface (pending SMTP configuration).
  return { ok: true, message: "Thank you. We have received your enquiry and will be in touch." };
}
