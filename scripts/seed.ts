/**
 * Seeds taxonomy + the School ERP listing. Run: npm run seed [-- --sample]
 *  - Categories and the School ERP entry are real content (facts taken from the ERP's README/package files).
 *  - `--sample` adds clearly-marked layout placeholders for agents and courses (never use in production).
 * Idempotent: upserts by (kind, slug). Refuses to run against a non-local DB unless --force.
 */
import mongoose from "mongoose";
import { Category } from "@/server/db/models/category";
import { CatalogItem } from "@/server/db/models/catalog-item";

type Kind = "product" | "agent" | "course";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set (use .env.local)");
const args = new Set(process.argv.slice(2));
if (!/127\.0\.0\.1|localhost/.test(uri) && !args.has("--force")) {
  throw new Error("Refusing to seed a non-local database without --force");
}

const categories = [
  ...[
    ["erp", "ERP Systems"],
    ["school", "School Management Systems"],
    ["college", "College Management Systems"],
    ["ecommerce", "E-commerce Applications"],
    ["business", "Business Management Software"],
    ["ai-applications", "AI Applications"],
    ["custom", "Custom Software"],
    ["developer-tools", "Developer Tools"],
    ["other", "Other Applications"],
  ].map(([slug, name], order) => ({ kind: "product", slug, name, order })),
  ...[
    ["productivity", "Productivity Agents"],
    ["automation", "Business Automation"],
    ["research", "Research Agents"],
    ["booking", "Travel & Booking Agents"],
    ["ecommerce", "E-commerce & Shopping Agents"],
    ["education", "Education Agents"],
    ["assistants", "Personal Assistants"],
    ["workflow", "Workflow Automation"],
  ].map(([slug, name], order) => ({ kind: "agent", slug, name, order })),
  ...[
    ["mern", "MERN Stack Development"],
    ["full-stack", "Full Stack Development"],
    ["react", "React Development"],
    ["nodejs", "Node.js Development"],
    ["ai-ml", "AI & Machine Learning"],
    ["generative-ai", "Generative AI"],
    ["agentic-ai", "Agentic AI Development"],
    ["other", "Other Programming Courses"],
  ].map(([slug, name], order) => ({ kind: "course", slug, name, order })),
];

const schoolErp = {
  kind: "product",
  slug: "school-management-erp",
  title: "School Management ERP",
  summary: "A multi-tenant school ERP with dedicated portals for administrators, teachers, students and parents.",
  description:
    "One deployment serves many schools, each isolated, branded and configured by its own administrators. Covers admissions, students and parents, attendance, exams and report cards, fees and payroll, and campus operations such as library, transport, hostel and inventory.",
  category: "school",
  features: [
    "Admissions, students and parent links",
    "Attendance with parent alerts",
    "Exams, marks and report cards (PDF)",
    "Fees, receipts, refunds and payroll",
    "Dynamic roles and permissions",
    "Reports with Excel and PDF export",
  ],
  status: "available",
  purchaseModel: "contact",
  plans: [],
  publishStatus: "published",
  featured: true,
  details: {
    modules: [
      "Students, parents and admissions",
      "Academic setup, timetable and syllabus",
      "Attendance and leave",
      "Examinations, marks and report cards",
      "Fees and payroll",
      "Library, transport, hostel, inventory, canteen, visitors",
      "Certificates and ID cards",
      "Announcements, calendar and messaging",
      "Reports and audit log",
    ],
    technologies: ["Node.js", "Express", "MongoDB", "React", "TypeScript", "Tailwind CSS"],
    requirements: ["Node.js 20 or later", "MongoDB 6 or later"],
    support: "Not yet available as a published offering. Contact us to discuss your requirements.",
  },
};

const samples = [
  {
    kind: "agent", slug: "sample-research-agent", title: "Sample Research Agent",
    summary: "Layout placeholder for an AI research agent listing.", category: "research",
    features: ["Source-cited answers", "Report export"], status: "coming_soon", purchaseModel: "subscription",
    agentMode: "demo",
    plans: [{ name: "Monthly", prices: [{ currency: "INR", amountMinor: 99900, interval: "month" }], features: [] }],
  },
  {
    kind: "agent", slug: "sample-booking-agent", title: "Sample Booking Agent",
    summary: "Layout placeholder for a travel and booking agent listing.", category: "booking",
    features: ["Itinerary planning"], status: "coming_soon", purchaseModel: "subscription", agentMode: "demo",
  },
  {
    kind: "course", slug: "sample-mern-course", title: "Complete MERN Stack Development",
    summary: "Layout placeholder for a recorded MERN course.", category: "mern",
    status: "coming_soon", purchaseModel: "one_time", courseType: "recorded", level: "Beginner to advanced",
    plans: [{ name: "Full course", prices: [{ currency: "INR", amountMinor: 499900, discountedMinor: 399900 }], features: [] }],
    details: { outcomes: ["Placeholder outcome"], curriculum: [{ title: "Module 1 (placeholder)", lessons: ["Lesson 1", "Lesson 2"] }] },
  },
  {
    kind: "course", slug: "sample-agentic-ai-masterclass", title: "Agentic AI Development",
    summary: "Layout placeholder for a live masterclass.", category: "agentic-ai",
    status: "coming_soon", purchaseModel: "one_time", courseType: "masterclass",
  },
].map((s) => ({ ...s, sample: true, publishStatus: "published" }));

async function main() {
  await mongoose.connect(uri!);
  await Promise.all([Category.syncIndexes(), CatalogItem.syncIndexes()]);
  for (const c of categories) await Category.updateOne({ kind: c.kind as Kind, slug: c.slug }, { $set: c }, { upsert: true });
  const items = [schoolErp, ...(args.has("--sample") ? samples : [])];
  for (const i of items) {
    // findOne+save so the pre-validate hook (startingPriceMinor) and validators run.
    const doc = (await CatalogItem.findOne({ kind: i.kind as Kind, slug: i.slug })) ?? new CatalogItem();
    doc.set(i);
    await doc.save();
  }
  console.log(`Seeded ${categories.length} categories and ${items.length} catalogue items.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
