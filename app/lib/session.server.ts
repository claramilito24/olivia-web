import { createCookieSessionStorage, redirect } from "react-router";

function getSessionSecret() {
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) {
    throw new Error(
      "SESSION_SECRET no está definido. Revisá el archivo .env y reiniciá pm2.",
    );
  }
  return sessionSecret;
}

function cookieSecure() {
  if (process.env.COOKIE_SECURE === "false") return false;
  if (process.env.COOKIE_SECURE === "true") return true;
  return process.env.NODE_ENV === "production";
}

function getStorage() {
  return createCookieSessionStorage({
    cookie: {
      name: "__olivia_session",
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secrets: [getSessionSecret()],
      secure: cookieSecure(),
      maxAge: 60 * 60 * 24 * 7,
    },
  });
}

export async function getSession(request: Request) {
  return getStorage().getSession(request.headers.get("Cookie"));
}

export async function commitSession(
  session: Awaited<ReturnType<typeof getSession>>,
) {
  return getStorage().commitSession(session);
}

export async function destroySession(
  session: Awaited<ReturnType<typeof getSession>>,
) {
  return getStorage().destroySession(session);
}

export async function requireAdmin(request: Request) {
  const session = await getSession(request);
  if (!session.get("admin")) {
    throw redirect("/panel/login");
  }
  return session;
}

export async function isAdmin(request: Request) {
  const session = await getSession(request);
  return Boolean(session.get("admin"));
}
