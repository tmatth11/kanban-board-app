"use client";

import { signUpUser } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useActionState, useState } from "react";

export default function SignUpForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [state, formAction, isPending] = useActionState(signUpUser, null);

    const isFormInvalid =
        isPending ||
        [email, password, confirmPassword].some((field) => !field.trim());

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>Sign up</CardTitle>
                <CardDescription>
                    Create an account using an email and password.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form action={formAction}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={email}
                                placeholder="Enter email"
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            {state?.errors.email && (
                                <p className="form-error">{state.errors.email[0]}</p>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                value={password}
                                placeholder="Enter password"
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            {state?.errors.password && (
                                <p className="form-error">{state.errors.password[0]}</p>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="confirm-password">
                                Confirm Password
                            </FieldLabel>
                            <Input
                                id="confirm-password"
                                name="confirm-password"
                                type="password"
                                value={confirmPassword}
                                placeholder="Confirm password"
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                            />
                            {state?.errors.confirmPassword && (
                                <p className="form-error">{state.errors.confirmPassword[0]}</p>
                            )}
                        </Field>
                        {state?.error && (
                            <p className="form-error">{state.error}</p>
                        )}
                        <FieldGroup>
                            <Field>
                                <Button type="submit" disabled={isFormInvalid}>
                                    Create account
                                </Button>
                                <FieldDescription className="px-6 text-center">
                                    Already have an account?{" "}
                                    <Link href="/auth/login">Log in</Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
