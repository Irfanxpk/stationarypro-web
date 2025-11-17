"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPatch } from "../../lib/api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

const STATUS_FLOW = ["Placed", "Confirmed", "Out for Delivery", "Delivered"];

export default function AdminPage() {
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    const [orders, setOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

 

    // Load all orders
    useEffect(() => {
        if (!isAuthenticated)
        {
            router.replace("/login");
        }
        async function loadOrders() {
            setLoading(true);
            try
            {
                const data = await apiGet("/admin/orders");
                setOrders(data);
            } catch (err)
            {
                toast.error("Failed to load orders");
            } finally
            {
                setLoading(false);
            }
        }
        loadOrders();
    }, [ isAuthenticated ]);

    const filteredOrders =
        statusFilter === "ALL"
            ? orders
            : orders.filter((o) => o.status === statusFilter);

    // Advance order status
    const advanceStatus = async (order) => {
        const currentIndex = STATUS_FLOW.indexOf(order.status);
        if (currentIndex === STATUS_FLOW.length - 1) return;

        const nextStatus = STATUS_FLOW[currentIndex + 1];

        try
        {
            const updated = await apiPatch(`/admin/orders/${order.id}/status`, {
                status: nextStatus,
            });

            setOrders((prev) =>
                prev.map((o) => (o.id === order.id ? updated : o))
            );

            toast.success(`Status updated → ${nextStatus}`);
        } catch (err)
        {
            toast.error("Failed to update status");
        }
    };

    // Cancel order
    const cancelOrder = async (orderId) => {
        try
        {
            const updated = await apiPatch(`/admin/orders/${orderId}/status`, {
                status: "Cancelled",
            });

            setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? updated : o))
            );

            toast.success("Order Cancelled");
        } catch (err)
        {
            toast.error("Failed to cancel order");
        }
    };

    // Skeleton loader
    const Skeleton = () => (
        <div className="animate-pulse bg-white p-4 border rounded-lg shadow-sm">
            <div className="h-4 bg-gray-300 rounded w-1/2 mb-3"></div>
            <div className="h-3 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-300 rounded w-1/4 mt-4"></div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-4xl mx-auto p-4"
        >
            <h2 className="text-3xl font-bold mb-6">Admin Orders</h2>

            {/* Filter */}
            <div className="mb-6">
                <label className="text-gray-700 font-medium mr-3">Filter Status:</label>
                <select
                    className="border px-3 py-1 rounded"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All</option>
                    {STATUS_FLOW.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>

            {/* Loading skeletons */}
            {loading && (
                <div className="space-y-4">
                    <Skeleton />
                    <Skeleton />
                    <Skeleton />
                </div>
            )}

            {/* No orders */}
            {!loading && !filteredOrders.length && (
                <p className="text-gray-500">No orders found.</p>
            )}

            {/* Orders list */}
            <div className="space-y-6">
                {filteredOrders.map((order) => (
                    <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border rounded-lg p-4 shadow-sm bg-white"
                    >
                        <div className="flex justify-between items-center mb-2">
                            <p>
                                <strong>Order ID:</strong>{" "}
                                <Link
                                    href={`/orders/${order.id}`}
                                    className="text-blue-600 underline"
                                >
                                    {order.id}
                                </Link>
                            </p>

                            <span
                                className={`px-3 py-1 rounded text-sm ${order.status === "Cancelled"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-gray-100 text-gray-700"
                                    }`}
                            >
                                {order.status}
                            </span>
                        </div>

                        <p>
                            <strong>Customer:</strong> {order.customer?.phone || "Unknown"}
                        </p>

                        <p>
                            <strong>Total:</strong> ₹{order.totalAmount}
                        </p>

                        {/* Address */}
                        <div className="mt-2 text-sm text-gray-700">
                            <strong>Address:</strong>
                            <br />
                            {order.deliveryAddress &&
                                `${order.deliveryAddress.street}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state}, ${order.deliveryAddress.zipCode}, ${order.deliveryAddress.country}`}
                        </div>

                        {/* Items List */}
                        <div className="mt-3">
                            <strong>Items:</strong>
                            <ul className="list-disc ml-6 text-sm mt-1">
                                {order.items.map((item, i) => (
                                    <li key={i}>
                                        {item.product.name} x {item.quantity} = ₹
                                        {item.product.price * item.quantity}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={() => advanceStatus(order)}
                                disabled={
                                    order.status === "Delivered" || order.status === "Cancelled"
                                }
                                className={`flex-1 px-4 py-2 rounded text-white ${order.status === "Delivered" ||
                                    order.status === "Cancelled"
                                    ? "bg-gray-400"
                                    : "bg-blue-600 hover:bg-blue-700"
                                    }`}
                            >
                                {order.status === "Delivered"
                                    ? "Delivered"
                                    : "Advance Status →"}
                            </button>

                            {/* Cancel Button */}
                            {order.status !== "Cancelled" &&
                                order.status !== "Delivered" && (
                                    <button
                                        onClick={() => cancelOrder(order.id)}
                                        className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                                    >
                                        Cancel Order
                                    </button>
                                )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
