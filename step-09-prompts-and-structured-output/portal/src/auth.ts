import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";

// The portal's own sign-in, copied from Part I and cut down: no sign-up, because Stockroom adds its
// customers' people itself (connector/scripts/portal-identity.ts).
const make = () => {
  if ((env.BETTER_AUTH_SECRET ?? "").length < 32) throw new Error("BETTER_AUTH_SECRET is missing or too short.");
  return betterAuth({
    baseURL: env.PORTAL_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: env.AUTH_DB,
    trustedOrigins: [env.PORTAL_URL],
    emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
    // On one computer the connector's cookies would otherwise have the same names.
    advanced: { cookiePrefix: "stockroom-portal" },
    session: { expiresIn: 8 * 60 * 60 },
    plugins: [organization()],
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const first = await env.AUTH_DB.prepare("SELECT organizationId FROM member WHERE userId = ? ORDER BY createdAt LIMIT 1").bind(session.userId).first<{ organizationId: string }>();
            return first ? { data: { ...session, activeOrganizationId: first.organizationId } } : undefined;
          },
        },
      },
    },
  });
};
let instance: ReturnType<typeof make> | undefined;
export const getAuth = () => (instance ??= make());

export interface Person {
  userId: string;
  name: string;
  orgId: string;
  company: string;
  role: string;
  // Proves this sign-in to the connector. It stays on the server.
  sessionToken: string;
}

// A sign-in that is real, whether or not the person still belongs to a company.
export const hasSession = async (request: Request) => (await getAuth().api.getSession({ headers: request.headers })) !== null;

// Who is asking, from the sign-in cookie and nothing else. Membership is read again every time, so
// a person who was removed is out on their next click.
export async function personFrom(request: Request): Promise<Person | undefined> {
  const found = await getAuth().api.getSession({ headers: request.headers });
  const orgId = found?.session.activeOrganizationId;
  if (!found || !orgId) return undefined;
  const row = await env.AUTH_DB.prepare("SELECT m.role, o.name FROM member m JOIN organization o ON o.id = m.organizationId WHERE m.userId = ? AND m.organizationId = ?").bind(found.user.id, orgId).first<{ role: string; name: string }>();
  if (!row) return undefined;
  return { userId: found.user.id, name: found.user.name, orgId, company: row.name, role: row.role, sessionToken: found.session.token };
}
