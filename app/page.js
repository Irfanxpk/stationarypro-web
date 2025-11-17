"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiGet } from "../lib/api";
import { useCart } from "../app/context/CartContext";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadProducts() {
      try
      {
        const data = await apiGet("/products");
        setProducts(data);
      } catch (e)
      {
        console.error(e);
        toast.error("Failed to load products");
      } finally
      {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading)
  {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <h2 className="text-2xl font-bold text-gray-800">Available Products</h2>

      {/* Product Grid */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all border overflow-hidden flex flex-col"
          >
            {/* Product Image */}
            <div className="relative h-48 w-full">
              <Image
                src={p.image}
                alt={p.name}
                fill
                className="object-cover"
              />
            </div>

            {/* Product Body */}
            <div className="p-4 flex flex-col flex-1">
              <h3 className="text-lg font-semibold text-gray-900">
                {p.name}
              </h3>

              <p className="text-sm text-gray-500 line-clamp-2">
                {p.description}
              </p>

              <p className="text-xl font-bold text-gray-800 mt-auto">
                ₹{p.price}
              </p>

              <button
                onClick={() => {
                  addToCart(p.id); // 🔥 only pass productId
                  toast.success("Added to cart");
                }}
                className="mt-3 w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
