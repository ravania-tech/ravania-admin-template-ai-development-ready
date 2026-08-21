import { Button } from "@/components/atoms/Button";
import { ErrorPageTemplate } from "@/components/templates/ErrorPageTemplate";
import Link from "next/link";
export default function NotFound() {
  return (
    <ErrorPageTemplate
      description="The requested page does not exist or is no longer available."
      title="Page not found"
      action={
        <Button asChild>
          <Link href="/dashboard">Return to dashboard</Link>
        </Button>
      }
    />
  );
}
