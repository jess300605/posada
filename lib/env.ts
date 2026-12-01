/** Lee una variable de entorno obligatoria o falla con un mensaje claro. */
export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`missing_env_${name}`);
  return value;
}

/** Fecha de hoy (YYYY-MM-DD) en la zona horaria de El Salvador. */
export function todayInElSalvador(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" }).format(new Date());
}
