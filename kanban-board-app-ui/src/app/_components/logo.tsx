import Link from "next/link";
import { Kanban } from "lucide-react";

export default function Logo({
    onLinksClose,
    onSidebarClose,
    path,
}: {
    onLinksClose?: () => void;
    onSidebarClose?: () => void;
    path: string;
}) {
    const handleClick = () => {
        onLinksClose?.();
        onSidebarClose?.();
    };

    return (
        <>
            <Link
                href={path}
                className="link-hover flex items-center gap-2"
                onClick={handleClick}
                title="Go back to bookmarks page"
            >
                <div className="filled-icon">
                    <Kanban />
                </div>
                <span className="text-center font-semibold text-xl">
                    Kanban Board
                </span>
            </Link>
        </>
    );
}
