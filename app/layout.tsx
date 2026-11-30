import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NWIS-X // Ahead-of-Bit Nearby Wells Intelligence System (SIH26121)',
  description: 'An AI-Powered Offset Well Knowledge and Decision Support Platform for Drilling Operations, working alongside Oil India Limited eRTMAC.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body className="bg-[#f7f6f2] text-[#1c1e21] min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
