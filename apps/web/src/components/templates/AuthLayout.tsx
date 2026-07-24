import type { ReactNode } from "react";
import { Activity, CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";

type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  highlights?: Array<{
    label: string;
    description: string;
  }>;
  children: ReactNode;
};

const defaultHighlights = [
  {
    label: "Protected access",
    description: "Keep internal tools limited to authorized workspace users.",
  },
  {
    label: "Role-aware workspace",
    description:
      "Navigation and actions stay aligned with assigned permissions.",
  },
  {
    label: "Audit-ready activity",
    description: "Operational changes are designed to remain traceable.",
  },
];

export function AuthLayout({
  title,
  subtitle,
  eyebrow = "Secure workspace",
  highlights = defaultHighlights,
  children,
}: AuthLayoutProps) {
  const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Admin Workspace";

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="order-2 overflow-hidden rounded-lg border border-primary/20 bg-primary text-primary-foreground shadow-soft lg:order-1">
          <div className="relative p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-accent" />
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-xs font-semibold tracking-wide text-primary-foreground/70 uppercase">
                  Internal workspace
                </p>
                <h2 className="mt-3 text-2xl font-semibold">{appName}</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-primary-foreground/75">
                  A focused admin environment for access control, activity
                  visibility, and operational settings.
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10 ring-1 ring-primary-foreground/20">
                <ShieldCheck aria-hidden className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-10 rounded-lg bg-primary-foreground/10 p-5 ring-1 ring-primary-foreground/15">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-accent-foreground">
                  <Activity aria-hidden className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Workspace status</p>
                  <p className="text-xs leading-5 text-primary-foreground/70">
                    Authentication and access modules are ready for use.
                  </p>
                </div>
              </div>
            </div>

            <ul className="mt-8 space-y-4">
              {highlights.map((item) => (
                <li className="flex gap-3" key={item.label}>
                  <CheckCircle2
                    aria-hidden
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                  />
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="mt-1 text-sm leading-6 text-primary-foreground/70">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="order-1 w-full rounded-lg border border-border bg-surface p-6 shadow-soft sm:p-8 lg:order-2">
          <div className="mb-8 flex items-start justify-between gap-6">
            <div>
              <p className="text-sm font-semibold tracking-wide text-primary uppercase">
                {appName}
              </p>
              <p className="mt-5 text-xs font-semibold tracking-wide text-accent uppercase">
                {eyebrow}
              </p>
              <h1 className="mt-2 text-2xl font-semibold text-foreground">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {subtitle}
                </p>
              ) : null}
            </div>
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary sm:flex">
              <LockKeyhole aria-hidden className="h-5 w-5" />
            </div>
          </div>
          {children}
          <p className="mt-6 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
            Access is monitored for security and compliance. Contact your
            administrator if your account cannot sign in.
          </p>
        </section>
      </section>
    </main>
  );
}
