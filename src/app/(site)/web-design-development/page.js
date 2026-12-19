import { meta, html } from "@/data/pages/web-design-development";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function WebDesignDevelopmentPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

