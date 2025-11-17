"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";
import { apiPost } from "../../lib/api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Link from "next/link";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  // --------------- Redirect if cart empty ---------------
  if (!items.length)
  {
    return (
      <div className="text-center mt-10">
        <p className="text-gray-700">No items in cart.</p>
        <Link href="/" className="text-blue-600 underline mt-4 block">
          Back to Products
        </Link>
      </div>
    );
  }

  // ---------------- Handle Step 1 => Step 2 ----------------
  const handleStep1 = (e) => {
    e.preventDefault();
    setStep(2);
  };

  // ---------------- Place Order ----------------
  const placeOrder = async () => {
    if (!isAuthenticated)
    {
      toast.error("Login required!");
      router.push("/login");
      return;
    }

    setLoading(true);

    try
    {
      const res = await apiPost("/orders", { deliveryAddress: address });

      clearCart();
      toast.success("Order placed!");

      router.push(`/success?orderId=${res.order.id}`);
    } catch (err)
    {
      toast.error("Failed to place order");
    } finally
    {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-6">Checkout</h2>

      {/* ---------- STEP 1: ADDRESS ---------- */}
      {step === 1 && (
        <form onSubmit={handleStep1} className="space-y-4">
          <h3 className="text-xl font-semibold mb-2">Delivery Address</h3>

          <input
            className="w-full p-2 border rounded"
            placeholder="Street"
            value={address.street}
            onChange={(e) =>
              setAddress({ ...address, street: e.target.value })
            }
            required
          />

          <input
            className="w-full p-2 border rounded"
            placeholder="City"
            value={address.city}
            onChange={(e) =>
              setAddress({ ...address, city: e.target.value })
            }
            required
          />

          <input
            className="w-full p-2 border rounded"
            placeholder="State"
            value={address.state}
            onChange={(e) =>
              setAddress({ ...address, state: e.target.value })
            }
            required
          />

          <input
            className="w-full p-2 border rounded"
            placeholder="ZIP Code"
            value={address.zipCode}
            onChange={(e) =>
              setAddress({ ...address, zipCode: e.target.value })
            }
            required
          />

          <input
            className="w-full p-2 border rounded"
            placeholder="Country"
            value={address.country}
            onChange={(e) =>
              setAddress({ ...address, country: e.target.value })
            }
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Continue
          </button>
        </form>
      )}

      {/* ---------- STEP 2: CONFIRM ---------- */}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Confirm Order</h3>

          <div className="bg-gray-50 p-3 rounded">
            <strong>Address:</strong>
            <p>
              {address.street}, {address.city}, {address.state},{" "}
              {address.zipCode}, {address.country}
            </p>
          </div>

          <div>
            <h4 className="font-semibold">Items</h4>
            <ul className="mt-2 space-y-2">
              {items.map((item) => (
                <li key={item.productId}>
                  {item.product.name} x {item.quantity} = ₹
                  {item.product.price * item.quantity}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xl font-bold">Total: ₹{total}</p>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 bg-gray-300 py-2 rounded hover:bg-gray-400"
            >
              Back
            </button>

            <button
              onClick={placeOrder}
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-green-300"
            >
              {loading ? "Placing..." : "Place Order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
