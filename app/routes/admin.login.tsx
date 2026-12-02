import { Form, redirect, useActionData } from "react-router";
import type { Route } from "./+types/admin.login";
import { BrandLogo } from "~/components/BrandLogo";
import { verifyAdminPassword } from "~/lib/auth.server";
import {
  commitSession,
  getSession,
  isAdmin,
} from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Admin · OLIVIA" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await isAdmin(request)) {
    throw redirect("/panel");
  }
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  try {
    const formData = await request.formData();
    const password = String(formData.get("password") || "");

    if (!verifyAdminPassword(password)) {
      return { error: "Contraseña incorrecta." };
    }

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
      error:
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Revisá el .env y reiniciá pm2.",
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
