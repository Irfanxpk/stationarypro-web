"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiGet } from "../../../lib/api";
import Link from "next/link";

export default function OrderDetails() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);

    useEffect(() => {
        async function load() {
            const data = await apiGet(`/admin/orders/${id}`);
            setOrder(data);
        }
        load();
    }, [id]);

    if (!order)
    {
        return <p>Loading...</p>;
    }

    return (
        <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-2xl font-bold">Order Details</h2>

            <p><strong>Order ID:</strong> {order.id}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Total:</strong> ₹{order.totalAmount}</p>

            <h3 className="font-semibold mt-4">Items</h3>
            <ul className="list-disc ml-6">
                {order.items.map((item, i) => (
                    <li key={i}>
                        {item.product.name} x {item.quantity}
                    </li>
                ))}
            </ul>

            <Link
                href="/admin"
                className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded"
            >
                Back to Admin
            </Link>
        </div>
    );
}
