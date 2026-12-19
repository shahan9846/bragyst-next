import { meta, html } from "@/data/pages/home";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function HomePage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

