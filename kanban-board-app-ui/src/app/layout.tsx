import "./globals.css";
import { Instrument_Sans } from "next/font/google";
import { cn } from "@/lib/helpers";

const instrumentSans = Instrument_Sans({
    subsets: ["latin"],
    variable: "--font-sans",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en">
            <body
                className={`${cn("font-sans", instrumentSans.variable)} flex min-h-dvh flex-col antialiased`}
            >
                {children}
            </body>
        </html>
    );
}
