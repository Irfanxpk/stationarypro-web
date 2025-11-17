"use client";

import "./globals.css";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

function Header() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm p-4 sticky top-0 z-50">
      <nav className="max-w-6xl mx-auto flex items-center justify-between">
        <h1 className="text-xl font-bold">StationeryPro</h1>

        <div className="space-x-6 text-sm font-medium flex items-center">
          <Link href="/">Store</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/admin">Admin</Link>

          {!isAuthenticated && <Link href="/login">Login</Link>}

          {isAuthenticated && (
            <button
              className="text-red-600 hover:text-red-700"
              onClick={() => logout()}
            >
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900 min-h-screen">
        <AuthProvider>
          <CartProvider>
            <Toaster position="top-center" />
            <Header />
            <main className="max-w-6xl mx-auto p-4">{children}</main>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
