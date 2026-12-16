import { Form, redirect, useActionData } from "react-router";
import type { Route } from "./+types/admin.login";
import { BrandLogo } from "~/components/BrandLogo";
import { verifyAdminPassword } from "~/lib/auth.server";
import {
  getClientIp,
  isLoginBlocked,
  recordLoginFailure,
  resetLoginFailures,
} from "~/lib/login-rate-limit.server";
import {
  commitSession,
  getSession,
  isAdmin,
} from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin · OLIVIA" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await isAdmin(request)) {
    throw redirect("/panel");
  }
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const ip = getClientIp(request);
  const limit = isLoginBlocked(ip);
  if (limit.blocked) {
    return {
      error: `Demasiados intentos. Probá de nuevo en ${Math.ceil(limit.retryAfterSec / 60)} min.`,
    };
  }

  try {
    const formData = await request.formData();
    const password = String(formData.get("password") || "");

    if (!verifyAdminPassword(password)) {
      recordLoginFailure(ip);
      return { error: "Contraseña incorrecta." };
    }

    resetLoginFailures(ip);
    const session = await getSession(request);
    session.set("admin", true);
    return redirect("/panel", {
      headers: {
        "Set-Cookie": await commitSession(session),
      },
    });
  } catch (error) {
    console.error("[admin.login action]", error);
    return {
      error: "No se pudo iniciar sesión. Intentá de nuevo en un momento.",
    };
  }
}

export default function AdminLogin() {
  const data = useActionData<typeof action>();

  return (
    <div className="login-box">
      <div style={{ marginBottom: 24 }}>
        <BrandLogo size="lg" />
      </div>
      <h1>Ingresar</h1>
      <p style={{ color: "var(--mut)", marginTop: 0 }}>
        Panel de administración
      </p>
      <Form method="post" reloadDocument>
        {data?.error ? <div className="flash err">{data.error}</div> : null}
        <label htmlFor="password">Contraseña</label>
        <input
          className="f"
          id="password"
          name="password"
          type="password"
          required
          autoFocus
        />
        <button className="btn" type="submit" style={{ width: "100%", marginTop: 20 }}>
          Entrar
        </button>
      </Form>
    </div>
  );
}
