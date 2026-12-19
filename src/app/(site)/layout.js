import "@/styles/style.css";
import "@/styles/animations.css";
import "@/styles/responsive.css";
import "@/styles/theme-light.css";

import IconSprite from "@/components/IconSprite";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConsultModal from "@/components/ConsultModal";
import SiteEnhancements from "@/components/SiteEnhancements";

export default function SiteLayout({ children }) {
  return (
    <>
      <Loader />
      <IconSprite />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ConsultModal />
      <SiteEnhancements />
    </>
  );
}

