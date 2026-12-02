import { redirect } from "react-router";
import type { Route } from "./+types/admin.logout";
import { destroySession, getSession } from "~/lib/session.server";

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request);
  return redirect("/panel/login", {
    headers: {
      "Set-Cookie": await destroySession(session),
    },
  });
}

export async function loader() {
  return redirect("/panel/login");
}
