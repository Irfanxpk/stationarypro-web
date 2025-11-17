"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const { sendOtp, verifyOtp, loading, isAuthenticated } = useAuth();

    const [step, setStep] = useState(1);
    const [mobile, setMobile] = useState("");
    const [otp, setOtp] = useState("");

    const router = useRouter();
    const otpRef = useRef(null);

    // Redirect if already logged in
    useEffect(() => {
        if (isAuthenticated)
        {
            router.replace("/");
        }
    }, [isAuthenticated, router]);

    // Focus OTP input automatically
    useEffect(() => {
        if (step === 2 && otpRef.current)
        {
            otpRef.current.focus();
        }
    }, [step]);

    const validateMobile = (num) => /^[6-9]\d{9}$/.test(num);
    const validateOtp = (o) => /^\d{6}$/.test(o);

    const handleSendOtp = async (e) => {
        e.preventDefault();

        if (!validateMobile(mobile))
        {
            toast.error("Enter a valid 10-digit mobile number.");
            return;
        }

        try
        {
            await sendOtp(mobile);
            toast.success("OTP sent!");
            setStep(2);
        } catch
        {
            toast.error("Failed to send OTP");
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();

        if (!validateOtp(otp))
        {
            toast.error("OTP must be 6 digits.");
            return;
        }

        try
        {
            await verifyOtp(mobile, otp);
            toast.success("Login successful!");
            router.push("/");
        } catch
        {
            toast.error("Invalid OTP");
        }
    };

    return (
        <div className="min-h-[70vh] flex justify-center items-center">
            <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md transition-all">

                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
                    Login With OTP
                </h2>

                {/* Step 1: Mobile number */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-600">Mobile Number</label>
                            <input
                                type="tel"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="10-digit mobile number"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-blue-300"
                        >
                            {loading ? "Sending..." : "Send OTP"}
                        </button>
                    </form>
                )}

                {/* Step 2: OTP */}
                {step === 2 && (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">

                        <p className="text-gray-600 text-center mb-2">
                            OTP sent to <strong>{mobile}</strong>
                        </p>

                        <div>
                            <label className="block text-sm text-gray-600">Enter OTP</label>
                            <input
                                ref={otpRef}
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="6-digit OTP"
                                maxLength={6}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition disabled:bg-green-300"
                        >
                            {loading ? "Verifying..." : "Verify & Login"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="w-full text-sm text-blue-600 hover:underline mt-2"
                        >
                            Change Mobile Number
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
