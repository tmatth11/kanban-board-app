import Footer from "@/app/_components/footer";
import TopBar from "./_components/top-bar";

export default function BoardFormLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <TopBar />
            {children}
            <Footer />
        </>
    );
}
