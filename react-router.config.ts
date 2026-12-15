import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // DonWeb termina HTTPS y proxea en HTTP → Origin no coincide con request.url
  allowedActionOrigins: [
    "vps-6694716-x.dattaweb.com",
    "149.50.146.75",
    "*.dattaweb.com",
    "oliviaaccesoriosros.com",
    "www.oliviaaccesoriosros.com",
  ],
} satisfies Config;
