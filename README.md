# OLIVIA Web

Tienda online de accesorios hechos a mano. React Router v7 + PostgreSQL + panel de administración.

Los pedidos se cierran por WhatsApp (no hay checkout con tarjeta).

## Desarrollo local

1. Levantá PostgreSQL (Docker Desktop tiene que estar abierto):

```bash
docker compose up -d
```

2. Configurá el entorno y la app:

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

- Tienda: http://localhost:5173
- Admin: http://localhost:5173/panel/login

Contraseña por defecto (en `.env`): `olivia-admin`

Credenciales locales de Postgres (docker-compose): usuario/clave/db = `olivia`, puerto **5434** (para no chocar con otro Postgres local).

## Variables de entorno

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Postgres, ej. `postgresql://olivia:olivia@localhost:5434/olivia?schema=public` |
| `SESSION_SECRET` | Secreto largo para cookies de sesión |
| `ADMIN_PASSWORD` | Contraseña del panel admin |
| `WHATSAPP` | Número con código de país, sin `+` ni espacios (ej. `5491112345678`) |

## Admin

Desde `/panel` podés:

- Crear / editar / eliminar productos
- Manejar stock
- Elegir tag de imagen: ninguna, Novedad, Destacado, Más elegido
- Subir fotos
- Mostrar u ocultar publicaciones

La sección **Destacados** de la tienda muestra solo productos con tag `Destacado`.

## Deploy en DonWeb (Cloud Server)

En el mismo VPS van la app Node + PostgreSQL + las fotos.

### 1. Instalar dependencias del sistema

```bash
# Node 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib
```

### 2. Crear la base

```bash
sudo -u postgres psql <<'SQL'
CREATE USER olivia WITH PASSWORD 'poné-una-clave-fuerte';
CREATE DATABASE olivia OWNER olivia;
GRANT ALL PRIVILEGES ON DATABASE olivia TO olivia;
SQL
```

### 3. App

```bash
git clone <tu-repo> olivia-web
cd olivia-web
mkdir -p uploads
cp .env.example .env
# Editá .env:
# DATABASE_URL="postgresql://olivia:CLAVE@localhost:5432/olivia?schema=public"
# SESSION_SECRET=...
# ADMIN_PASSWORD=...
# WHATSAPP=549...

npm install
npx prisma migrate deploy
npm run db:seed   # opcional, solo la primera vez
npm run build
```

### 4. Proceso + Nginx

```bash
npm i -g pm2
pm2 start npm --name olivia -- start
pm2 save
```

```nginx
server {
  listen 80;
  server_name tu-dominio.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Asegurate de que `uploads/` persista y tenga permisos de escritura.

## Producción (seguridad mínima)

En el VPS, en `.env`:

```env
COOKIE_SECURE="true"
```

Después: `pm2 restart olivia`.

Headers y redirect de `www`: ver `deploy/nginx-olivia.conf` (no pises la config SSL de Certbot).

Backup de base + fotos:

```bash
bash /var/www/olivia-web/scripts/backup.sh
```

Cron semanal:

```bash
crontab -e
# 0 4 * * 1 bash /var/www/olivia-web/scripts/backup.sh
```

