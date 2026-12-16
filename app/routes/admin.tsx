import { Form, Link, Outlet } from "react-router";
import type { Route } from "./+types/admin";
import { requireAdmin } from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin · OLIVIA" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  return null;
}

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <div className="wrap">
        <div className="admin-bar">
          <div>
            <div className="eyebrow" style={{ color: "var(--gold)", letterSpacing: "0.2em", fontSize: 12, textTransform: "uppercase" }}>
              Panel
            </div>
            <h1>Administración</h1>
          </div>
          <div className="admin-actions">
            <Link className="btn ghost" to="/">
              Ver tienda
            </Link>
            <Link className="btn" to="/panel/productos/nuevo">
              Nuevo producto
            </Link>
            <Form method="post" action="/panel/logout" reloadDocument>
              <button className="ico" type="submit">
                Salir
              </button>
            </Form>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
