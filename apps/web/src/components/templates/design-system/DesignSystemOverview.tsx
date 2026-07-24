import Link from "next/link";
import {
  AppWindow,
  BarChart3,
  Blocks,
  Database,
  FileText,
  FormInput,
  GalleryVerticalEnd,
  Layers2,
  LayoutDashboard,
  LayoutTemplate,
  Navigation,
  Table2,
  TriangleAlert,
} from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";

const categories = [
  {
    title: "Base UI",
    href: "/design-system/base-ui",
    icon: Blocks,
    count: "35+",
    description:
      "Primitive components, overlays, tabs, carousel, menus, and display helpers.",
  },
  {
    title: "Forms",
    href: "/design-system/forms",
    icon: FormInput,
    count: "20+",
    description:
      "Inputs, validation-ready controls, uploaders, OTP, tags, and rich text.",
  },
  {
    title: "Modals",
    href: "/design-system/modals",
    icon: Layers2,
    count: "10+",
    description:
      "Dialog, confirmation, form, size, scroll, position, fullscreen, and alert patterns.",
  },
  {
    title: "Data Display",
    href: "/design-system/data-display",
    icon: Database,
    count: "8",
    description:
      "Metrics, status lists, description grids, timelines, boards, and calendar previews.",
  },
  {
    title: "Overlays",
    href: "/design-system/overlays",
    icon: GalleryVerticalEnd,
    count: "8",
    description:
      "Sheets, command menus, dropdowns, popovers, hover cards, tooltips, and context menus.",
  },
  {
    title: "Page Sections",
    href: "/design-system/page-sections",
    icon: LayoutTemplate,
    count: "8",
    description:
      "KPI strips, filter bars, action bars, summary panels, settings blocks, and banners.",
  },
  {
    title: "Application Patterns",
    href: "/design-system/application-patterns",
    icon: AppWindow,
    count: "6",
    description:
      "List, form, detail, split workspace, wizard, and state patterns for admin pages.",
  },
  {
    title: "Tables",
    href: "/design-system/tables",
    icon: Table2,
    count: "6",
    description:
      "Simple and advanced data table patterns for operational screens.",
  },
  {
    title: "Charts",
    href: "/design-system/charts",
    icon: BarChart3,
    count: "8",
    description: "Chart cards and dashboard widgets.",
  },
  {
    title: "Navigation",
    href: "/design-system/navigation",
    icon: Navigation,
    count: "9",
    description:
      "Sidebar, topbar, breadcrumbs, tabs, nav menu, command menu, and pagination.",
  },
  {
    title: "Feedback",
    href: "/design-system/feedback",
    icon: TriangleAlert,
    count: "12",
    description:
      "Alerts, toasts, loading, empty, error, banners, and confirmations.",
  },
  {
    title: "Templates",
    href: "/design-system/templates",
    icon: LayoutDashboard,
    count: "10",
    description:
      "Page-level templates for list, form, detail, wizard, split panel, auth, and error.",
  },
  {
    title: "Usage Rules",
    href: "/design-system/usage",
    icon: FileText,
    count: "Docs",
    description: "Naming, variants, accessibility, and regression guardrails.",
  },
];

const visualTokens = [
  {
    name: "Primary",
    value: "#123A6F",
    className: "bg-primary",
    description: "Main action, active navigation, and key links.",
  },
  {
    name: "Accent",
    value: "#8A560F",
    className: "bg-accent",
    description: "Eyebrows, supporting metadata, and secondary emphasis.",
  },
  {
    name: "Workspace",
    value: "#EEF2F7",
    className: "bg-background",
    description: "Admin canvas behind cards and panels.",
  },
  {
    name: "Panel",
    value: "#FFFFFF",
    className: "bg-surface",
    description: "Cards, dialogs, tables, and form containers.",
  },
];

export function DesignSystemOverview() {
  return (
    <div className="space-y-6">
      <PageHeader
        description="Use this catalog as the single source of truth for building admin screens consistently."
        title="Design System"
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {visualTokens.map((token) => (
          <Card className="overflow-hidden" key={token.name}>
            <div className={`h-16 border-b border-border ${token.className}`} />
            <div className="p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">
                  {token.name}
                </h2>
                <code className="font-mono text-xs font-semibold text-muted-foreground">
                  {token.value}
                </code>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {token.description}
              </p>
            </div>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Link href={category.href} key={category.href}>
              <Card className="h-full p-5 transition-colors hover:border-primary">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon aria-hidden className="h-5 w-5" />
                  </div>
                  <Badge tone="primary">{category.count}</Badge>
                </div>
                <h2 className="mt-4 text-base font-semibold text-foreground">
                  {category.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {category.description}
                </p>
              </Card>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
