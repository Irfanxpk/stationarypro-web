"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiGet, apiPost } from "../../lib/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { isAuthenticated } = useAuth();

    const [items, setItems] = useState([]); // [{ productId, quantity, product }]
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    // ------------ Load Cart from Backend ------------
    const loadCart = useCallback(async () => {
        if (!isAuthenticated) return; // no user logged in

        setLoading(true);
        try
        {
            const data = await apiGet("/cart");
            setItems(data.items || []);
            setTotal(data.total || 0);
        } catch (err)
        {
            console.error("Failed to load cart", err);
            toast.error("Failed to load cart");
        } finally
        {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadCart();
    }, [loadCart]);

    // ------------ Add to Cart ------------
    const addToCart = async (productId) => {
        if (!isAuthenticated)
        {
            toast.error("Please log in first");
            return;
        }

        try
        {
            await apiPost("/cart/add", { productId, quantity: 1 });
            await loadCart();
            toast.success("Added to cart!");
        } catch (err)
        {
            toast.error("Failed to add to cart");
        }
    };

    // ------------ Update Quantity ------------
    const updateQty = async (productId, quantity) => {
        if (!isAuthenticated) return;

        try
        {
            await apiPost("/cart/update", { productId, quantity });
            await loadCart();
        } catch (err)
        {
            toast.error("Failed to update cart");
        }
    };

    // ------------ Remove Item ------------
    const removeFromCart = async (productId) => {
        if (!isAuthenticated) return;

        try
        {
            await apiPost("/cart/remove", { productId });
            await loadCart();
            toast.success("Item removed");
        } catch (err)
        {
            toast.error("Failed to remove item");
        }
    };

    // ------------ Clear Cart (After Order Placement) ------------
    const clearCart = () => {
        setItems([]);
        setTotal(0);
    };

    return (
        <CartContext.Provider
            value={{
                items,
                total,
                loading,
                addToCart,
                updateQty,
                removeFromCart,
                clearCart,
                loadCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}
