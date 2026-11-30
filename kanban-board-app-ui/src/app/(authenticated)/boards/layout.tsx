import Footer from "@/app/_components/footer";
import { SidebarProvider } from "@/components/ui/sidebar";
import BoardsSidebar from "./_components/boards-sidebar";

export default function BoardLayout({ children }: LayoutProps<"/boards">) {
    return (
        <div className="mx-auto w-full max-w-[1920px]">
            <SidebarProvider>
                <BoardsSidebar className="relative h-full border-r" />
                <div className="w-full">{children}</div>
            </SidebarProvider>
            <Footer />
        </div>
    );
}
