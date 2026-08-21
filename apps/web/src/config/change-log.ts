export const changeLog = [
  {
    version: "0.4.0",
    date: "2026-08-21",
    title: "Generic admin interaction foundation",
    changes: [
      "Actionable structured errors with validation summaries, retry guidance, and copyable request references.",
      "URL-backed server lists with allowlisted sorting, page-size controls, responsive filters, and accurate row ranges.",
      "Adaptive remote selection, exact decimal inputs, and timezone-aware business date and timestamp helpers.",
      "Server-provided display settings and visible demo, preview, or staging deployment context.",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-08-03",
    title: "Reusable workflows and dashboard",
    changes: [
      "Typed fictional performance dashboard with URL filters, scenarios, and reconciled drill-downs.",
      "Long-form authoring template with local draft recovery and unsaved-change protection.",
      "Remote-capable search selection and server-paginated administration lists.",
      "Canonical system overview API, embedded documentation, object-access seams, and stronger CI gates.",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-07-25",
    title: "Admin foundation upgrade",
    changes: [
      "HttpOnly cookie authentication through the Next.js BFF.",
      "Live IAM workspaces with an explicit resettable demo adapter.",
      "Typed settings, session controls, dashboard summary, and richer audit context.",
      "Permission-aware navigation and protected production UI catalogue.",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-07-01",
    title: "Reusable starter baseline",
    changes: [
      "Atomic design component catalogue and responsive admin shell.",
      "Generic Go API with users, roles, permissions, settings, audit logs, and files.",
    ],
  },
] as const;
