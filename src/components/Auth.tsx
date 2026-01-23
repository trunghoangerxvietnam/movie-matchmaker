"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { User as UserIcon, LogOut } from "lucide-react";

export function Auth() {
    const [user, setUser] = useState<User | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        // MOCK AUTH CHECK
        // If we are using placeholder keys, we mock the login so user can test UI
        if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder") || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
            setTimeout(() => {
                const mockUser = {
                    id: "demo-user-123",
                    email: email,
                    app_metadata: {},
                    user_metadata: {},
                    aud: "authenticated",
                    created_at: new Date().toISOString()
                } as User;
                setUser(mockUser);
                setShowModal(false);
                setLoading(false); // Fix: Stop loading
            }, 800);
            return;
        }

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/`,
                    },
                });
                if (error) throw error;
                setMessage("Kiểm tra email để xác nhận đăng ký!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                setShowModal(false);
            }
        } catch (error: any) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        if (user?.id === "demo-user-123") {
            setUser(null);
        } else {
            await supabase.auth.signOut();
        }
    };

    if (user) {
        return (
            <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-sm text-gray-400">{user.email}</span>
                <button
                    onClick={handleLogout}
                    className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition border border-gray-700"
                    title="Đăng xuất"
                >
                    <LogOut size={16} />
                </button>
            </div>
        );
    }

    return (
        <>
            <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 rounded-full text-sm font-semibold text-white hover:bg-red-700 transition shadow-lg"
            >
                <UserIcon size={16} />
                <span className="hidden sm:inline">Đăng nhập</span>
            </button>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-gray-900 p-8 rounded-2xl border border-gray-800 shadow-2xl relative">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            ✕
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-6 text-center">
                            {isSignUp ? "Tạo tài khoản" : "Đăng nhập"}
                        </h2>

                        <form onSubmit={handleAuth} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-3 bg-gray-800 rounded-lg text-white border border-gray-700 focus:border-red-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Mật khẩu</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-3 bg-gray-800 rounded-lg text-white border border-gray-700 focus:border-red-500 focus:outline-none"
                                    required
                                />
                            </div>

                            {message && (
                                <p className={`text-sm ${message.includes("Kiểm tra") ? "text-green-500" : "text-red-500"}`}>
                                    {message}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-red-600 to-pink-600 rounded-lg text-white font-bold hover:opacity-90 transition disabled:opacity-50"
                            >
                                {loading ? "Đang xử lý..." : (isSignUp ? "Đăng ký" : "Đăng nhập")}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-gray-400 text-sm">
                            {isSignUp ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
                            <button
                                onClick={() => { setIsSignUp(!isSignUp); setMessage(""); }}
                                className="text-white hover:underline font-semibold"
                            >
                                {isSignUp ? "Đăng nhập ngay" : "Đăng ký ngay"}
                            </button>
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
