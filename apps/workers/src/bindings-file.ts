/** Formato de infra/vertra/bindings.json: o banco registrado de cada ambiente (dados não secretos). */
export interface BindingsFile {
  ambientes?: Record<string, { dbHost: string | null; dbName: string | null } | undefined>;
}
