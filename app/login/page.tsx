"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { api } from "@/convex/_generated/api";

// Sign-up is closed unless NEXT_PUBLIC_ALLOW_SIGNUP is set to "true".
const canSignUp = process.env.NEXT_PUBLIC_ALLOW_SIGNUP === "true";

export default function Login() {
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: creating } = useSignUpWithUsernamePassword(api.auth);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const details = {
      username: String(form.get("username")),
      password: String(form.get("password")),
    };
    const result =
      isNew && canSignUp ? await signUp(details) : await signIn(details);
    if (result.status === "complete") router.push("/admin");
    else setError(result.userError.error.replaceAll("_", " ").toLowerCase());
  }

  return (
    <main className="login">
      <h1>{isNew ? "Create account" : "Welcome back"}</h1>
      <form onSubmit={submit}>
        <input name="username" placeholder="Username" autoComplete="username" required />
        <input name="password" type="password" placeholder="Password" required />
        {error && <p role="alert">{error}</p>}
        <button className="primary-button" disabled={pending || creating}>
          {isNew ? "Create account" : "Log in"}
        </button>
      </form>
      {canSignUp && (
        <button type="button" onClick={() => setIsNew(!isNew)}>
          {isNew ? "I have an account" : "Create an account"}
        </button>
      )}
    </main>
  );
}