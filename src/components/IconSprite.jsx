import { iconSpriteHtml } from "@/data/pages/_shared";

export default function IconSprite() {
  return <div dangerouslySetInnerHTML={{ __html: iconSpriteHtml }} suppressHydrationWarning />;
}

