import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "@/context/Web3Context";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GiwaGrants | Sybil-Resistant Quadratic Funding",
  description: "The first Sybil-resistant Quadratic Funding platform on the GIWA chain. Backed by institutional KYC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased min-h-screen flex flex-col`}>
        <Web3Provider>
          <Toaster 
            position="bottom-right" 
            toastOptions={{ 
              style: { 
                background: 'rgba(25, 25, 35, 0.85)', 
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff', 
                borderRadius: '16px',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
              } 
            }} 
          />
          <div className="flex-grow flex flex-col">
            {children}
          </div>
          <Footer />
        </Web3Provider>
      </body>
    </html>
  );
}
