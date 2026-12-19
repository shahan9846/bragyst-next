import { meta, html } from "@/data/pages/ecommerce-marketing";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function EcommerceMarketingPage() {
  return <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
}

