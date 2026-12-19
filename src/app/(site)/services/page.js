import { meta, html } from "@/data/pages/services";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function ServicesPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

