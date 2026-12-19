import { meta, html } from "@/data/pages/seo";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function SeoPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

