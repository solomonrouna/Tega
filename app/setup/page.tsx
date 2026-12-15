"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "@/convex/_generated/api";

export default function Setup() {
  const { signUp, pending } = useSignUpWithUsernamePassword(api.auth);
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const result = await signUp({
      username: String(form.get("username")).trim(),
      password: String(form.get("password")),
    });
    if (result.status === "complete") router.push("/admin");
    else setError(result.userError.error.replaceAll("_", " ").toLowerCase());
  }

  return (
    <main className="login">
      <h1>Set up owner account</h1>
      <form onSubmit={submit}>
        <input name="username" placeholder="Username" autoCapitalize="none" required />
        <input name="password" type="text" placeholder="Password" required />
        {error && <p role="alert">{error}</p>}
        <button className="primary-button" disabled={pending}>Create account</button>
      </form>
    </main>
  );
}