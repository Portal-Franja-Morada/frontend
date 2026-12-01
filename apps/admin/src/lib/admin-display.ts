export function adminNombreCompleto(
  nombre: string | null,
  apellido: string | null,
): string {
  const completo = [nombre, apellido].filter(Boolean).join(" ").trim();
  return completo || "—";
}
