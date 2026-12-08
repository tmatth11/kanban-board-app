"use server";

import { setAuthCookies } from "@/lib/auth-cookies";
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
    const tokens = await loginResult.json();

    // Set access and refresh token cookies
    await setAuthCookies(tokens);

    redirect("/boards");
}

export async function logInUser(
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
            error: "Error: Login failed. Fields are invalid or login service is down.",
        };
    }

    // Extract necessary data for cookie storage
    const tokens = await loginResult.json();

    // Set access and refresh token cookies
    await setAuthCookies(tokens);

    redirect("/boards");
}

export async function logOutUser() {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    // Call log out endpoint if access token is present
    if (accessToken) {
        try {
            await fetch(`${process.env.API_URL}/api/Auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
        }
        catch (error){
            console.error("Failed to invalidate token on server:", error);
        }
    }

    // Delete access and refresh token cookies
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");

    redirect("/");
}

export async function getAccessToken() {
    const cookieStore = await cookies();
    
    return cookieStore.get("accessToken")?.value;
}