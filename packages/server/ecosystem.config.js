module.exports = {
  apps: [
    {
      name: "kanban-palacio",
      cwd: __dirname,
      script: "dist/index.js",
      env: {
        NODE_ENV: "production",
        PORT: 8080,
      },
      autorestart: true,
      watch: false,
    },
  ],
};
