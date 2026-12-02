export type NavLink = { label: string; href: string; description?: string };
export type NavItem = { label: string; href: string; children?: NavLink[] };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Products",
    href: "/products",
    children: [
      { label: "All Products", href: "/products", description: "Everything we build and sell" },
      { label: "ERP Solutions", href: "/products?category=erp" },
      { label: "Education Management", href: "/products?category=education" },
      { label: "E-commerce Solutions", href: "/products?category=ecommerce" },
      { label: "Business Applications", href: "/products?category=business" },
      { label: "Custom Applications", href: "/services" },
    ],
  },
  {
    label: "AgentBook",
    href: "/agentbook",
    children: [
      { label: "Explore AgentBook", href: "/agentbook", description: "Our AI agent marketplace" },
      { label: "Productivity Agents", href: "/agentbook?category=productivity" },
      { label: "Business Automation", href: "/agentbook?category=automation" },
      { label: "Research Agents", href: "/agentbook?category=research" },
      { label: "Booking Agents", href: "/agentbook?category=booking" },
      { label: "E-commerce Agents", href: "/agentbook?category=ecommerce" },
      { label: "Education Agents", href: "/agentbook?category=education" },
    ],
  },
  {
    label: "Academy",
    href: "/academy",
    children: [
      { label: "All Courses", href: "/academy", description: "Recorded and live learning" },
      { label: "MERN Stack Development", href: "/academy?category=mern" },
      { label: "Full Stack Development", href: "/academy?category=full-stack" },
      { label: "AI & Machine Learning", href: "/academy?category=ai-ml" },
      { label: "Agentic AI Development", href: "/academy?category=agentic-ai" },
      { label: "Live Masterclasses", href: "/academy?type=masterclass" },
      { label: "Upcoming Workshops", href: "/academy?type=workshop" },
    ],
  },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
];

export const footerNav = {
  Products: [
    { label: "All Products", href: "/products" },
    { label: "ERP Solutions", href: "/products?category=erp" },
    { label: "Education Management", href: "/products?category=education" },
    { label: "E-commerce", href: "/products?category=ecommerce" },
  ],
  AgentBook: [
    { label: "Explore Agents", href: "/agentbook" },
    { label: "Productivity", href: "/agentbook?category=productivity" },
    { label: "Business Automation", href: "/agentbook?category=automation" },
  ],
  Academy: [
    { label: "All Courses", href: "/academy" },
    { label: "Live Masterclasses", href: "/academy?type=masterclass" },
    { label: "Workshops", href: "/academy?type=workshop" },
  ],
  Company: [
    { label: "Services", href: "/services" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/legal/privacy" },
    { label: "Terms and Conditions", href: "/legal/terms" },
    { label: "Refund Policy", href: "/legal/refunds" },
  ],
} satisfies Record<string, NavLink[]>;
