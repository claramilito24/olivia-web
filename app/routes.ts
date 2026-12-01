import {
  type RouteConfig,
  index,
  route,
  layout,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("uploads/*", "routes/uploads.$.tsx"),
  route("admin/login", "routes/admin.login.tsx"),
  route("admin/logout", "routes/admin.logout.tsx"),
  layout("routes/admin.tsx", [
    route("admin", "routes/admin._index.tsx"),
    route("admin/productos/nuevo", "routes/admin.productos.nuevo.tsx"),
    route("admin/productos/:id/editar", "routes/admin.productos.$id.editar.tsx"),
  ]),
] satisfies RouteConfig;
