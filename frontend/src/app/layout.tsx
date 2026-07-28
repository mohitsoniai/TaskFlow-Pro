import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '../components/ThemeProvider';
import { Toaster } from '../components/Toaster';

export const metadata: Metadata = {
  title: 'TaskFlow Pro | Developed by MOHIT SWARNKAR',
  description: 'Production Ready Full Stack Task Management Application. Developed by MOHIT SWARNKAR.',
  authors: [{ name: 'MOHIT SWARNKAR' }],
  other: {
    developer: 'MOHIT SWARNKAR',
    copyright: '© 2026 MOHIT SWARNKAR',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
