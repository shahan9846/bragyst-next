import { meta, html } from "@/data/pages/personal-branding";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function PersonalBrandingPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

