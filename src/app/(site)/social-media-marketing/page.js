import { meta, html } from "@/data/pages/social-media-marketing";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function SocialMediaMarketingPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

