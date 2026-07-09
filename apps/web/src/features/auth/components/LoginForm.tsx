"use client";

import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Alert } from "@/components/molecules/Alert";
import { FormField } from "@/components/molecules/FormField";
import { PasswordInput } from "@/components/molecules/PasswordInput";
import { useAuthSession } from "@/hooks/useAuthSession";
import { login } from "@/services/auth-service";

export function LoginForm() {
  const router = useRouter();
  const { saveSession } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await login(email, password);
      saveSession(result);
      router.push("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <FormField htmlFor="email" label="Email">
        <Input
          autoComplete="email"
          id="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </FormField>
      <FormField htmlFor="password" label="Password">
        <PasswordInput
          autoComplete="current-password"
          id="password"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          value={password}
        />
      </FormField>
      {error ? (
        <Alert tone="danger">{error}</Alert>
      ) : null}
      <Button className="w-full" loading={submitting} type="submit">
        <LogIn aria-hidden className="h-4 w-4" />
        Sign in
      </Button>
    </form>
  );
}
