export const metadata = {
  title: {
    default: "Bragyst | Digital Marketing Agency in Doha, Qatar",
    template: "%s",
  },
  description:
    "Bragyst is a digital marketing agency in Doha, Qatar offering performance marketing, social media, SEO, personal branding, web design and e-commerce marketing for businesses in Qatar and the GCC.",
  icons: {
    icon: "/assets/icons/favicon.png",
    apple: "/assets/icons/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="no-js" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
        />
        <meta name="theme-color" content="#121110" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(d){d.className=d.className.replace("no-js","js");try{sessionStorage.getItem("bragyst-intro")&&(d.className+=" intro-seen")}catch(e){}var t;try{t=localStorage.getItem("bragyst-theme")}catch(e){}d.setAttribute("data-theme",t==="light"?"light":"dark")})(document.documentElement);`,
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

