import './globals.css';
import { ReactNode } from 'react';
export const metadata = {
  title: 'Crumb Journal',
  description: 'Bakery sales and purchase journal',
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
