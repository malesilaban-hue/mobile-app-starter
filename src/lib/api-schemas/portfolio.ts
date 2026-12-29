import { z } from "zod/v4";

// Schemas the phone app's portfolio operations share. This file imports no server module.

export const HealthStatus = z.enum(["unknown", "healthy", "warning", "critical", "maintenance"]);
export const ConnectionStatus = z.enum(["not_configured", "pending", "connected", "degraded"]);
const Timestamp = z.iso.datetime({ offset: true });

export const Application = z.object({
  id: z.uuid(),
  name: z.string(),
  category: z.string(),
  summary: z.string(),
  healthStatus: HealthStatus,
  connectionStatus: ConnectionStatus,
  lastVerifiedAt: Timestamp.nullable(),
  ventureId: z.uuid().nullable(),
  ventureName: z.string().nullable(),
});

export const Venture = z.object({
  id: z.uuid(),
  name: z.string(),
  sector: z.string(),
  baseCurrency: z.string(),
  timezone: z.string(),
  applicationCount: z.number().int(),
});

export const Activity = z.object({
  id: z.uuid(),
  entityType: z.enum(["venture", "application"]),
  entityName: z.string(),
  action: z.enum(["created", "updated"]),
  createdAt: Timestamp,
});

export const APPLICATION_COLUMNS =
  "id, name, category, summary, connection_status, health_status, last_verified_at, venture_id, ventures(name)";
export const VENTURE_COLUMNS = "id, name, sector, base_currency, timezone, applications(count)";
export const ACTIVITY_COLUMNS = "id, entity_type, entity_name, action, created_at";

// Postgres prints timestamps with microseconds and a +00:00 offset; the contract carries ISO strings.
const iso = (value: string) => new Date(value).toISOString();

export function toApplication(row: {
  id: string;
  name: string;
  category: string;
  summary: string;
  connection_status: string;
  health_status: string;
  last_verified_at: string | null;
  venture_id: string | null;
  ventures: { name: string } | null;
}) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    summary: row.summary,
    healthStatus: row.health_status as z.infer<typeof HealthStatus>,
    connectionStatus: row.connection_status as z.infer<typeof ConnectionStatus>,
    lastVerifiedAt: row.last_verified_at ? iso(row.last_verified_at) : null,
    ventureId: row.venture_id,
    ventureName: row.ventures?.name ?? null,
  };
}

export function toVenture(row: {
  id: string;
  name: string;
  sector: string;
  base_currency: string;
  timezone: string;
  applications: { count: number }[];
}) {
  return {
    id: row.id,
    name: row.name,
    sector: row.sector,
    baseCurrency: row.base_currency,
    timezone: row.timezone,
    applicationCount: row.applications[0]?.count ?? 0,
  };
}

export function toActivity(row: {
  id: string;
  entity_type: string;
  entity_name: string;
  action: string;
  created_at: string;
}) {
  return {
    id: row.id,
    entityType: row.entity_type as "venture" | "application",
    entityName: row.entity_name,
    action: row.action as "created" | "updated",
    createdAt: iso(row.created_at),
  };
}
