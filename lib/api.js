"use client";

import { useAuth } from "../app/context/AuthContext";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";

// ---------- Internal Helper ----------
async function request(path, options = {}) {
    const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
    });

    // Auto logout on 401
    if (res.status === 401)
    {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        throw new Error("Unauthorized");
    }

    let data;
    try
    {
        data = await res.json();
    } catch
    {
        throw new Error(`Invalid JSON response from ${path}`);
    }

    if (!res.ok)
    {
        throw new Error(data.error || data.message || "API error");
    }

    return data;
}

// ---------- Public Functions ----------
export function apiGet(path) {
    return request(path, { method: "GET" });
}

export function apiPost(path, body) {
    return request(path, {
        method: "POST",
        body: JSON.stringify(body),
    });
}

export function apiPatch(path, body) {
    return request(path, {
        method: "PATCH",
        body: JSON.stringify(body),
    });
}

export function apiDelete(path) {
    return request(path, { method: "DELETE" });
}
