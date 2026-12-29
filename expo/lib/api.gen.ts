// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CreateApplicationInput {
  name: string;
  category?: string;
  summary?: string;
  ventureId?: string | null;
}
export interface CreateApplicationOutput {
  id: string;
  name: string;
  category: string;
  summary: string;
  healthStatus: "unknown" | "healthy" | "warning" | "critical" | "maintenance" | "__unknown__";
  connectionStatus: "not_configured" | "pending" | "connected" | "degraded" | "__unknown__";
  lastVerifiedAt: string | null;
  ventureId: string | null;
  ventureName: string | null;
}
/** Registers an application. Its health and connection start as unknown and not configured. */
export function createApplication(input: CreateApplicationInput): Promise<CreateApplicationOutput> {
  return api.post<CreateApplicationOutput>(`/api/public/applications`, input).then((data) => _knownEnums(data, {"props":{"healthStatus":{"enum":["unknown","healthy","warning","critical","maintenance"]},"connectionStatus":{"enum":["not_configured","pending","connected","degraded"]}}}) as CreateApplicationOutput);
}

export interface CreateVentureInput {
  name: string;
  sector?: string;
}
export interface CreateVentureOutput {
  id: string;
  name: string;
  sector: string;
  baseCurrency: string;
  timezone: string;
  applicationCount: number;
}
export function createVenture(input: CreateVentureInput): Promise<CreateVentureOutput> {
  return api.post<CreateVentureOutput>(`/api/public/ventures`, input);
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
/** Deletes the caller's sign-in account; for the owner, also the portfolio records. */
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface GetAccountOutput {
  isOwner: boolean;
}
/** Whether the signed-in account is the PANDA ONE owner. */
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/account`);
}

export interface GetApplicationInput {
  id: string;
}
export interface GetApplicationOutput {
  id: string;
  name: string;
  category: string;
  summary: string;
  healthStatus: "unknown" | "healthy" | "warning" | "critical" | "maintenance" | "__unknown__";
  connectionStatus: "not_configured" | "pending" | "connected" | "degraded" | "__unknown__";
  lastVerifiedAt: string | null;
  ventureId: string | null;
  ventureName: string | null;
}
export function getApplication(input: GetApplicationInput): Promise<GetApplicationOutput> {
  const { id, ...rest } = input;
  return api.get<GetApplicationOutput>(`/api/public/applications/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"healthStatus":{"enum":["unknown","healthy","warning","critical","maintenance"]},"connectionStatus":{"enum":["not_configured","pending","connected","degraded"]}}}) as GetApplicationOutput);
}

export interface GetAppLinksOutput {
  emailConfirmedUrl: string;
  resetPasswordUrl: string;
}
/** Web addresses the sign-in emails return to. */
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/links`);
}

export interface GetOverviewOutput {
  counts: {
    ventures: number;
    applications: number;
    health: {
      unknown: number;
      healthy: number;
      warning: number;
      critical: number;
      maintenance: number;
    };
    connection: {
      notConfigured: number;
      pending: number;
      connected: number;
      degraded: number;
    };
  };
  applications: {
    id: string;
    name: string;
    category: string;
    summary: string;
    healthStatus: "unknown" | "healthy" | "warning" | "critical" | "maintenance" | "__unknown__";
    connectionStatus: "not_configured" | "pending" | "connected" | "degraded" | "__unknown__";
    lastVerifiedAt: string | null;
    ventureId: string | null;
    ventureName: string | null;
  }[];
  ventures: {
    id: string;
    name: string;
    sector: string;
    baseCurrency: string;
    timezone: string;
    applicationCount: number;
  }[];
  recentActivity: {
    id: string;
    entityType: "venture" | "application" | "__unknown__";
    entityName: string;
    action: "created" | "updated" | "__unknown__";
    createdAt: string;
  }[];
}
/** Group overview: counts over the whole portfolio, the first applications and ventures, recent activity. */
export function getOverview(): Promise<GetOverviewOutput> {
  return api.get<GetOverviewOutput>(`/api/public/overview`).then((data) => _knownEnums(data, {"props":{"applications":{"items":{"props":{"healthStatus":{"enum":["unknown","healthy","warning","critical","maintenance"]},"connectionStatus":{"enum":["not_configured","pending","connected","degraded"]}}}},"recentActivity":{"items":{"props":{"entityType":{"enum":["venture","application"]},"action":{"enum":["created","updated"]}}}}}}) as GetOverviewOutput);
}

export interface ListActivityInput {
  after?: {
    createdAt: string;
    id: string;
  };
}
export interface ListActivityOutput {
  activity: {
    id: string;
    entityType: "venture" | "application" | "__unknown__";
    entityName: string;
    action: "created" | "updated" | "__unknown__";
    createdAt: string;
  }[];
  next: {
    createdAt: string;
    id: string;
  } | null;
}
/** Portfolio changes, newest first. Pass the returned `next` as `after` for the following page. */
export function listActivity(input: ListActivityInput = {}): Promise<ListActivityOutput> {
  return api.get<ListActivityOutput>(`/api/public/activity` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"activity":{"items":{"props":{"entityType":{"enum":["venture","application"]},"action":{"enum":["created","updated"]}}}}}}) as ListActivityOutput);
}

export interface ListApplicationsOutput {
  applications: {
    id: string;
    name: string;
    category: string;
    summary: string;
    healthStatus: "unknown" | "healthy" | "warning" | "critical" | "maintenance" | "__unknown__";
    connectionStatus: "not_configured" | "pending" | "connected" | "degraded" | "__unknown__";
    lastVerifiedAt: string | null;
    ventureId: string | null;
    ventureName: string | null;
  }[];
}
export function listApplications(): Promise<ListApplicationsOutput> {
  return api.get<ListApplicationsOutput>(`/api/public/applications`).then((data) => _knownEnums(data, {"props":{"applications":{"items":{"props":{"healthStatus":{"enum":["unknown","healthy","warning","critical","maintenance"]},"connectionStatus":{"enum":["not_configured","pending","connected","degraded"]}}}}}}) as ListApplicationsOutput);
}

export interface ListVenturesOutput {
  ventures: {
    id: string;
    name: string;
    sector: string;
    baseCurrency: string;
    timezone: string;
    applicationCount: number;
  }[];
}
export function listVentures(): Promise<ListVenturesOutput> {
  return api.get<ListVenturesOutput>(`/api/public/ventures`);
}
