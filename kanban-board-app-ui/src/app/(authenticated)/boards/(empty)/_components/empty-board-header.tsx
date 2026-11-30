import ModeToggle from "@/app/_components/mode-toggle";
import MobileSidebarTrigger from "../../_components/mobile-sidebar-trigger";
import LogOutButton from "../../../_components/log-out-button";

export default function EmptyBoardHeader() {
    return (
        <header className="top-bar">
            <div className="flex items-center justify-between md:justify-end">
                <MobileSidebarTrigger />
                <div className="flex gap-2">
                    <LogOutButton />
                    <ModeToggle />
                </div>
            </div>
        </header>
    );
}
