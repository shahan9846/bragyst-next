import { meta, html } from "@/data/pages/performance-marketing";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function PerformanceMarketingPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

