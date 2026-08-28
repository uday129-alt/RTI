import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { LanguageProvider } from '@/lib/LanguageContext';

export const metadata: Metadata = {
  title: 'RTI Citizen — Public Information & RTI Filing Portal',
  description: 'Search public government records before filing, identify authorities, and prepare Right to Information applications step-by-step.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-800 flex flex-col min-h-screen">
        {/* Subtle Indian Tricolor Accent Strip */}
        <div className="h-1.5 w-full flex">
          <div className="h-full w-1/3 bg-amber-600"></div>
          <div className="h-full w-1/3 bg-slate-200"></div>
          <div className="h-full w-1/3 bg-emerald-700"></div>
        </div>

        <LanguageProvider>
          <Navbar />
          {/* Wider desktop container: max-w-[1400px] with comfortable padding */}
          <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 lg:px-10 py-7 lg:py-10">
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
