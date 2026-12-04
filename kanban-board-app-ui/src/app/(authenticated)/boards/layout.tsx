import Footer from "@/app/_components/footer";
import { SidebarProvider } from "@/components/ui/sidebar";
import BoardsSidebar from "./_components/boards-sidebar";
import { getBoardCount } from "@/lib/queries/board";

export const instant = false;

export default async function BoardLayout({
    children,
}: LayoutProps<"/boards">) {
    const boardCountResult = await getBoardCount();
    let boardCount = null;
    if (boardCountResult.success) {
        boardCount = boardCountResult.data;
    }

    return (
        <div className="mx-auto w-full max-w-[1920px]">
            <SidebarProvider>
                <BoardsSidebar boardCount={boardCount} className="relative h-full border-r" />
                <div className="w-full">{children}</div>
            </SidebarProvider>
            <Footer />
        </div>
    );
}
