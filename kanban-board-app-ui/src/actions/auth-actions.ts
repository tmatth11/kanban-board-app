"use server";

import { LoginUserState, SignUpUserState } from "@/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function signUpUser(
    prevState: SignUpUserState,
    formData: FormData,
) {
    // Extract form data
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirm-password") as string;

    // Check if password matches confirm password
    if (password !== confirmPassword) {
        return {
            error: "Error: Passwords do not match.",
        };
    }

    // Send POST request to register user
    const registerResult = await fetch(`${process.env.API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    // Return error if present
    if (!registerResult.ok) {
        return {
            error: "Error: Registration failed. Fields are invalid or registration service is down.",
        };
    }

    // Send POST request to automatically log in user
    const loginResult = await fetch(`${process.env.API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    // Redirect user to login page if request failed
    if (!loginResult.ok) {
        redirect("/auth/login");
    }

    // Extract necessary data for cookie storage
    const { accessToken, refreshToken, expiresIn } = await loginResult.json();
    const cookieStore = await cookies();

    // Store access token as an HTTP-only cookie
    cookieStore.set("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: expiresIn,
        path: "/",
    });
    
    // Store refresh token as an HTTP-only cookie
    cookieStore.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: expiresIn,
        path: "/",
    });

    redirect("/boards");
}

export async function loginUser(
    prevState: LoginUserState,
    formData: FormData,
) {
    // Extract form data
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // Send POST request to automatically log in user
    const loginResult = await fetch(`${process.env.API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    // Return error if present
    if (!loginResult.ok) {
        return {
            error: "Error: Login failed. Fields are invalid or registration service is down.",
        };
    }

    // Extract necessary data for cookie storage
    const { accessToken, refreshToken, expiresIn } = await loginResult.json();
    const cookieStore = await cookies();

    // Store access token as an HTTP-only cookie
    cookieStore.set("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: expiresIn,
        path: "/",
    });
    
    // Store refresh token as an HTTP-only cookie
    cookieStore.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: expiresIn,
        path: "/",
    });

    redirect("/boards");
}