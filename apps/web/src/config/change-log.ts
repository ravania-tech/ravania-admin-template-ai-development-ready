export const changeLog = [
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
