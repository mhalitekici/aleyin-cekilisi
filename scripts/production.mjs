if (process.env.VERCEL_ENV === "production") {
  for (const name of ["AUTH_KEY", "BOX_KEY", "CODE_KEY", "CRON_SECRET"])
    if (!/^[a-f0-9]{64}$/.test(process.env[name] || ""))
      throw Error("Geçersiz " + name);
  await import("./migrate.mjs");
}
