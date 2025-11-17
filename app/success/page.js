"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { Suspense } from "react";

function SuccessContent() {
    const params = useSearchParams();
    const orderId = params.get("orderId");

    return (
        <div className="min-h-[70vh] flex flex-col justify-center items-center text-center">
            <CheckCircle className="text-green-600" size={80} />

            <h1 className="text-3xl font-bold mt-4">Order Placed Successfully!</h1>

            {orderId && (
                <p className="text-gray-700 mt-2">
                    Your Order ID: <strong>{orderId}</strong>
                </p>
            )}

            <p className="text-gray-600 mt-2">
                Thank you for shopping with StationeryPro.
            </p>

            <Link
                href="/"
                className="mt-6 inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
                Continue Shopping
            </Link>
        </div>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={<div className="text-center mt-20">Loading...</div>}>
            <SuccessContent />
        </Suspense>
    );
}
