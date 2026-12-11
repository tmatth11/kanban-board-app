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
                            {state?.fieldErrors?.email && (
                                <p className="form-error">
                                    {state.fieldErrors.email}
                                </p>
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
                            <FieldDescription>
                                At least 6 characters, with a digit, an
                                uppercase letter, a lowercase letter, and a
                                symbol.
                            </FieldDescription>
                            {state?.fieldErrors?.password && (
                                <p className="form-error">
                                    {state.fieldErrors.password}
                                </p>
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
                            {state?.fieldErrors?.confirmPassword && (
                                <p className="form-error">
                                    {state.fieldErrors.confirmPassword}
                                </p>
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
