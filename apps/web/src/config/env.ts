import { z } from "zod";

const serverEnvSchema = z
  .object({
    API_INTERNAL_BASE_URL: z.url().default("http://localhost:8080/api/v1"),
    API_INTERNAL_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
    APP_BASE_URL: z.url().optional(),
    AUTH_COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
    AUTH_COOKIE_SECURE: z.enum(["true", "false"]).optional(),
    BFF_MAX_BODY_BYTES: z.coerce
      .number()
      .int()
      .positive()
      .default(1 << 20),
    DEMO_MODE: z.enum(["true", "false"]).default("false"),
    NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && value.DEMO_MODE === "true") {
      context.addIssue({
        code: "custom",
        path: ["DEMO_MODE"],
        message: "DEMO_MODE cannot be enabled in production.",
      });
    }
    if (
      value.AUTH_COOKIE_SAME_SITE === "none" &&
      value.AUTH_COOKIE_SECURE === "false"
    ) {
      context.addIssue({
        code: "custom",
        path: ["AUTH_COOKIE_SECURE"],
        message: "SameSite=None cookies must be secure.",
      });
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  input: Record<string, string | undefined>,
): ServerEnv {
  return serverEnvSchema.parse(input);
}
