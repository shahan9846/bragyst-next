import "@/styles/admin.css";

export const metadata = {
  title: "Bragyst Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <>{children}</>;
}

