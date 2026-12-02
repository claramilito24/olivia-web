import {
  type RouteConfig,
  index,
  route,
  layout,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("uploads/*", "routes/uploads.$.tsx"),
  route("panel/login", "routes/admin.login.tsx"),
  route("panel/logout", "routes/admin.logout.tsx"),
  layout("routes/admin.tsx", [
    route("panel", "routes/admin._index.tsx"),
    route("panel/productos/nuevo", "routes/admin.productos.nuevo.tsx"),
    route("panel/productos/:id/editar", "routes/admin.productos.$id.editar.tsx"),
  ]),
] satisfies RouteConfig;
