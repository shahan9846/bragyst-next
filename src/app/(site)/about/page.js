import "@/styles/about-hero.css";
import { meta, html } from "@/data/pages/about";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function AboutPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

