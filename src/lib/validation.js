import { z } from "zod";

export const SERVICE_OPTIONS = [
  { value: "performance-marketing", label: "Performance Marketing" },
  { value: "social-media-marketing", label: "Social Media Marketing" },
  { value: "seo", label: "Search Engine Optimization (SEO)" },
  { value: "personal-branding", label: "Personal Branding" },
  { value: "web-design-development", label: "Web Design & Development" },
  { value: "ecommerce-marketing", label: "E-commerce Marketing" },
  { value: "multiple", label: "Several services / not sure yet" },
];

export const POSITION_OPTIONS = [
  { value: "social-media-executive", label: "Social Media Executive" },
  { value: "performance-marketing-specialist", label: "Performance Marketing Specialist" },
  { value: "graphic-designer", label: "Graphic Designer" },
  { value: "video-editor", label: "Video Editor" },
  { value: "seo-executive", label: "SEO Executive" },
  { value: "web-developer", label: "Web Developer (WordPress)" },
  { value: "general", label: "General application" },
];

export const BLOG_CATEGORIES = [
  { value: "social", label: "Social media" },
  { value: "seo", label: "SEO" },
  { value: "ads", label: "Paid ads" },
  { value: "web", label: "Web design" },
  { value: "branding", label: "Personal branding" },
  { value: "ecommerce", label: "E-commerce" },
];

const PHONE_RE = /^\+?[0-9\s\-().]{7,20}$/;

export function getServiceLabel(value) {
  return SERVICE_OPTIONS.find((o) => o.value === value)?.label || value;
}

export function getPositionLabel(value) {
  return POSITION_OPTIONS.find((o) => o.value === value)?.label || value;
}

export function getCategoryLabel(value) {
  return BLOG_CATEGORIES.find((c) => c.value === value)?.label || value;
}

export const enquirySchema = z.object({
  source: z.enum(["contact", "consultation"]).default("contact"),
  name: z.string().trim().min(2, "Please enter at least 2 characters.").max(150),
  email: z.string().trim().email("Please enter a valid email, e.g. name@company.com.").max(190),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .refine((v) => !v || PHONE_RE.test(v), "Please enter a valid phone number, including the country code."),
  company: z.string().trim().max(150).optional().default(""),
  service: z.string().trim().min(1, "Please choose the service you're interested in.").max(80),
  message: z.string().trim().min(10, "Please add a few more details (at least 10 characters).").max(5000),
  website: z.string().optional().default(""), // honeypot
});

export const applicationSchema = z.object({
  name: z.string().trim().min(2, "Please enter at least 2 characters.").max(150),
  email: z.string().trim().email("Please enter a valid email, e.g. name@email.com.").max(190),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .refine((v) => !v || PHONE_RE.test(v), "Please enter a valid phone number, including the country code."),
  service: z.string().trim().min(1, "Please choose the position you are applying for.").max(100),
  portfolio: z
    .string()
    .trim()
    .min(1, "Please add a link to your CV, portfolio or LinkedIn profile.")
    .max(500)
    .refine((v) => /^https?:\/\/\S+\.\S+/i.test(v), "Please enter a full link starting with https://"),
  message: z.string().trim().min(10, "Please add a few more details (at least 10 characters).").max(5000),
  website: z.string().optional().default(""), // honeypot
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "closed"]).optional(),
  notes: z.string().max(5000).nullable().optional(),
});

export const applicationUpdateSchema = z.object({
  status: z.enum(["new", "reviewing", "shortlisted", "rejected", "hired"]).optional(),
  notes: z.string().max(5000).nullable().optional(),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(255),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(190)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only use lowercase letters, numbers, and hyphens."),
  category: z.string().trim().min(1, "Category is required.").max(60),
  excerpt: z.string().trim().min(10, "Excerpt should be at least 10 characters.").max(500),
  content: z.string().trim().min(20, "Article content should be at least 20 characters."),
  cover_image: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((v) => !v || /^(https?:\/\/|\/)\S+/i.test(v), "Cover image must be a valid URL or /path."),
  cover_alt: z.string().trim().max(255).optional().default(""),
  author: z.string().trim().min(2).max(120).optional().default("Bragyst team"),
  read_time: z.string().trim().min(2).max(40).optional().default("5 min read"),
  featured: z.boolean().optional().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  published_at: z.string().trim().optional().default(""),
});

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatZodErrors(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues) {
    const key = issue.path[0];
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

