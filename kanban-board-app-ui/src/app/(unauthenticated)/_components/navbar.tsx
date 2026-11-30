"use client";

import Logo from "@/app/_components/logo";
import { useState } from "react";

export default function Navbar() {
    const [isLinksOpen, setIsLinksOpen] = useState(false);

    const handleLinksClose = () => {
        setIsLinksOpen(false);
    };

    return (
        <header className="bg-card sticky top-0 z-50 border-b">
            <nav className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                {/* Top navbar */}
                <div className="flex items-center justify-between">
                    <Logo onLinksClose={handleLinksClose} path="/" />
                </div>
            </nav>
        </header>
    );
}