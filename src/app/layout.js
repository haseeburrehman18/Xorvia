import "./globals.css"; 
import { Toaster } from "sonner";
import ThemeProvider from "../components/ThemeProvider";
export const metadata = {
  title: "Xorvia",
  description: "AI-native platform that turns a single idea into a validated plan, brand, financials, website, and launch roadmap.",
  icons: { icon: "/images/logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body> 
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster position="bottom-right"/>
        </body>
      
    </html>
  );
}
