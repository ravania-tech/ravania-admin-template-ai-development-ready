import type { Metadata } from "next";

import { AuthLayout } from "@/components/templates/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <AuthLayout
      subtitle="Use your internal account to access the workspace."
      title="Sign in"
    >
      <LoginForm />
    </AuthLayout>
  );
}
