import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/ui/Navigation';

export const metadata: Metadata = {
  title: 'Enrollment ROI Planner | Model Revenue & Hiring Decisions',
  description: 'Model Enrollment Specialist performance, revenue, cost, ROI, and hiring decisions over a 1-12 month horizon using enrollment-driven assumptions.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Navigation />
        <main className="pt-16">
          {children}
        </main>
      </body>
    </html>
  );
}
