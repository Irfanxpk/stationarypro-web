"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";

export default function CartPage() {
    const { items, updateQty, removeFromCart, total, loading } = useCart();

    if (loading)
    {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!items.length)
    {
        return (
            <div className="text-center mt-10">
                <h2 className="text-2xl font-bold">Your Cart</h2>
                <p className="text-gray-600 mt-2">Your cart is empty.</p>

                <Link
                    href="/"
                    className="inline-block mt-6 bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
                >
                    Back to Products
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded shadow max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Your Cart</h2>

            {/* List Items */}
            {items.map((item) => (
                <div
                    key={item.productId}
                    className="flex justify-between items-center border-b pb-4 mb-4"
                >
                    <div>
                        <p className="font-semibold">{item.product.name}</p>
                        <p className="text-sm text-gray-600">₹{item.product.price}</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                                updateQty(item.productId, Number(e.target.value))
                            }
                            className="border rounded px-2 py-1 w-16 text-center"
                        />

                        <button
                            className="text-red-600 font-semibold"
                            onClick={() => removeFromCart(item.productId)}
                        >
                            Remove
                        </button>
                    </div>
                </div>
            ))}

            {/* Total */}
            <p className="font-bold text-2xl mt-4">Total: ₹{total}</p>

            {/* Checkout */}
            <Link
                href="/checkout"
                className="block text-center mt-6 bg-green-600 text-white py-2 rounded hover:bg-green-700"
            >
                Proceed to Checkout
            </Link>
        </div>
    );
}
