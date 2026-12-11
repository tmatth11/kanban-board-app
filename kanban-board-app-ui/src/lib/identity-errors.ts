import { IdentityProblem } from "@/types/auth";
import "server-only";

export async function readProblem(
    res: Response,
): Promise<IdentityProblem | null> {
    try {
        return (await res.json()) as IdentityProblem;
    } catch {
        return null;
    }
}

export function mapRegisterErrors(problem: IdentityProblem | null) {
    const fieldErrors: { email?: string; password?: string } = {};
    let general: string | undefined;

    for (const [code, messages] of Object.entries(problem?.errors ?? {})) {
        if (code.startsWith("Password")) {
            fieldErrors.password ??= messages[0];
        } else if (code.startsWith("Duplicate") || code.startsWith("Invalid")) {
            fieldErrors.email ??= messages[0];
        } else {
            general ??= messages[0];
        }
    }

    if (Object.keys(fieldErrors).length === 0 && !general) {
        general = "Registration failed. Please try again later.";
    }

    return { fieldErrors, general };
}

export function mapLoginError(status: number, problem: IdentityProblem | null) {
    if (status === 401) {
        switch (problem?.detail) {
        case "LockedOut":
            return "This account is temporarily locked. Try again later.";
        case "NotAllowed":
            return "This account is not allowed to sign in. Confirm your email first.";
        case "RequiresTwoFactor":
            return "Two-factor authentication is required.";
        default:
            return "Incorrect email or password.";
        }
    }

    return "Login service is unavailable. Please try again later.";
}
