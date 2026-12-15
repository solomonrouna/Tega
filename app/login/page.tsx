"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "@/convex/_generated/api";

export default function Login() {
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const result = await signIn({
      username: String(form.get("username")).trim(),
      password: String(form.get("password")),
    });
    if (result.status === "complete") router.push("/admin");
    else setError("Wrong username or password. Please try again.");
  }

  return (
    <main className="login">
      <h1>Welcome back</h1>
      <form onSubmit={submit}>
        <input name="username" placeholder="Username" autoComplete="username" autoCapitalize="none" required />
        <input
          name="password"
          type={show ? "text" : "password"}
          placeholder="Password"
          autoComplete="current-password"
          required
        />
        <button type="button" onClick={() => setShow(!show)}>
          {show ? "Hide password" : "Show password"}
        </button>
        {error && <p role="alert">{error}</p>}
        <button className="primary-button" disabled={pending}>
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}