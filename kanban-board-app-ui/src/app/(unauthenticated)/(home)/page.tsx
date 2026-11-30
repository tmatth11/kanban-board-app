import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Home",
    description: "Visually organize all your tasks on any device",
};


export default function HomePage() {
    return (
        <div className="main-layout">
            <p>HomePage works!</p>
        </div>
    );
}
