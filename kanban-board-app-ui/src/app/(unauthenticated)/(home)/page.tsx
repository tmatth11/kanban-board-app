import { Metadata } from "next";
import Hero from "./_components/hero";
import Features from "./_components/features";
import FAQ from "./_components/faq";
import CallToAction from "./_components/call-to-action";

export const metadata: Metadata = {
    title: "Home",
    description: "Visually organize all your tasks on any device",
};

export default function HomePage() {
    return (
        <div className="main-layout">
            <Hero />
            <Features />
            <FAQ />
            <CallToAction />
        </div>
    );
}
