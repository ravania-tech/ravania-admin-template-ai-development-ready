"use client";

import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";
import { FormField } from "@/components/molecules/FormField";
import { PasswordInput } from "@/components/molecules/PasswordInput";
import { useAuthSession } from "@/hooks/useAuthSession";
import { login } from "@/services/auth-service";

export function LoginForm() {
  const router = useRouter();
  const { saveSession } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await authenticate();
  }

  async function authenticate() {
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(email, password);
      saveSession(result);
      router.push("/dashboard");
    } catch (caught) {
      setError(caught);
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
      <FormErrorFeedback
        error={error}
        fieldId={(field) => field}
        onRetry={() => void authenticate()}
        title="Sign in failed"
      />
      <Button className="w-full" loading={submitting} type="submit">
        <LogIn aria-hidden className="h-4 w-4" />
        Sign in
      </Button>
    </form>
  );
}
