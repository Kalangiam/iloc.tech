/** Custom-development service offerings. Moves to the admin-managed database in Phase 5. */
export const services = [
  { title: "Custom ERP Development", text: "Tailored ERP systems modelled on how your organisation actually works." },
  { title: "School Management Systems", text: "Admissions, academics, fees and parent portals for schools." },
  { title: "College Management Systems", text: "Academic and administrative platforms for colleges and universities." },
  { title: "E-commerce Development", text: "Storefronts, catalogues and checkout built for your market." },
  { title: "Web Application Development", text: "Modern, secure web applications from concept to launch." },
  { title: "AI Application Development", text: "Practical AI-powered features and products." },
  { title: "Agentic AI Development", text: "Agent-based applications connected to your tools and data." },
  { title: "Business Automation", text: "Automate repetitive workflows and reporting." },
  { title: "Technical Consulting", text: "Architecture reviews and technology guidance." },
] as const;

export const enquiryServices: string[] = [...services.map((s) => s.title), "Other / not sure yet"];

export const budgetRanges = ["Not sure yet", "Under ₹50,000", "₹50,000 – ₹2,00,000", "₹2,00,000 – ₹10,00,000", "Above ₹10,00,000"];
