import { Metadata } from "next";
import SignUpFormWrapper from "./_components/sign-up-form-wrapper";

export const metadata: Metadata = {
    title: "Sign Up",
    description: "Sign up using an email and password",
};

export default function SignUpPage() {
    return (
        <div className="main-layout">
            <div className="flex flex-col items-center">
                <SignUpFormWrapper />
            </div>
        </div>
    );
}
