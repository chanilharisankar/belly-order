import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "HappyBellyCafe",
  description: "Table Order Management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-14 gap-6">
              <span className="font-bold text-gray-900">HappyBellyCafe</span>
              <Link href="/" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Tables
              </Link>
              <Link href="/kitchen" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Kitchen
              </Link>
              <Link href="/admin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Admin
              </Link>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
