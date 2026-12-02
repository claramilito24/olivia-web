module.exports = {
  apps: [
    {
      name: "olivia",
      cwd: "/var/www/olivia-web",
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
