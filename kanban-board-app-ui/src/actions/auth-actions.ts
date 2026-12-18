"use server";

import { getAccessToken, setAuthCookies } from "@/lib/auth-cookies";
import {
    mapLoginError,
    mapRegisterErrors,
    readProblem,
} from "@/lib/identity-errors";
import { LoginUserState, SignUpUserState } from "@/types/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import z from "zod";

const signUpSchema = z
    .object({
        email: z.email("Please enter a valid email address."),
        password: z.string().min(1, "Password is required."),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
    });

export async function signUpUser(
    prevState: SignUpUserState,
    formData: FormData,
): Promise<SignUpUserState> {
    // Parse form data
    const validatedFields = signUpSchema.safeParse({
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? "").trim(),
        confirmPassword: String(formData.get("confirm-password") ?? "").trim(),
    });

    // Return potential validation errors
    if (!validatedFields.success) {
        const flattenedError = z.flattenError(
            validatedFields.error,
        ).fieldErrors;

        return {
            fieldErrors: {
                email: flattenedError.email?.[0],
                password: flattenedError.password?.[0],
                confirmPassword: flattenedError.confirmPassword?.[0],
            },
        };
    }

    // Extract releveant data
    const { email, password } = validatedFields.data;

    let registerResult: Response;

    // Try to send POST request to register user
    try {
        registerResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
    } catch {
        return { error: "Unable to reach the server. Please try again." };
    }

    // Return error if present
    if (!registerResult.ok) {
        const { fieldErrors, general } = mapRegisterErrors(
            await readProblem(registerResult),
        );

        return {
            error: general,
            fieldErrors,
        };
    }

    let loginResult: Response;

    // Try to send POST request to automatically log in user
    try {
        loginResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
    } catch {
        redirect("/auth/login");
    }

    // Extract necessary data for cookie storage
    const tokens = await loginResult.json();

    // Set access and refresh token cookies
    await setAuthCookies(tokens);

    redirect("/boards");
}

export async function logInUser(prevState: LoginUserState, formData: FormData) {
    // Parse form data
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    // Return errors if email or password are missing
    if (!email || !password) {
        return { error: "Email and password are required." };
    }

    let loginResult: Response;

    // Try to send POST request to log in user
    try {
        loginResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
    } catch {
        return { error: "Unable to reach the server. Please try again." };
    }

    // Return error if present
    if (!loginResult.ok) {
        return {
            error: mapLoginError(
                loginResult.status,
                await readProblem(loginResult),
            ),
        };
    }

    // Extract necessary data for cookie storage
    const tokens = await loginResult.json();

    // Set access and refresh token cookies
    await setAuthCookies(tokens);

    redirect("/boards");
}

export async function logOutUser() {
    const accessToken = await getAccessToken();
    const cookieStore = await cookies();

    // Call log out endpoint if access token is present
    if (accessToken) {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        } catch (error) {
            console.error("Failed to invalidate token on server:", error);
        }
    }

    // Delete access and refresh token cookies
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");

    redirect("/");
}
