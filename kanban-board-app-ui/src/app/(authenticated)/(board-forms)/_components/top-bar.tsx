import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import ModeToggle from "@/app/_components/mode-toggle";
import LogOutButton from "../../_components/log-out-button";

export default function TopBar() {
    return (
        <header className="top-bar">
            <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
                <Link
                    href="/boards"
                    className="link-hover flex items-center gap-2"
                    title="Back to boards"
                >
                    <ChevronLeft />
                    <span>Back</span>
                </Link>
                <div className="flex items-center gap-2">
                    <LogOutButton />
                    <ModeToggle />
                </div>
            </div>
        </header>
    );
}