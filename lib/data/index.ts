/**
 * Mock async data layer — the backend seam.
 *
 * All functions are async and return typed domain objects so that
 * swapping this module for real API calls requires only changing the
 * implementation here, not the call sites.
 *
 * TODO(backend): Replace each function body with a fetch() / Prisma / tRPC call.
 */

import type {
  Organization, User, Property, Template, Inspection, Report,
} from "@/lib/domain";
import {
  seedOrg, seedUsers, seedProperties,
  seedTemplate, seedMoveInTemplate,
  seedMoveOutInspection, seedMoveInInspection,
  seedReport,
} from "./seed";

// ─── Organization ─────────────────────────────────────────────────────────────

export async function getOrg(orgId: string): Promise<Organization | null> {
  if (orgId === seedOrg.id) return seedOrg;
  return null;
}

export async function getCurrentOrg(): Promise<Organization> {
  return seedOrg; // TODO(backend): derive from session
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getUsersByOrg(orgId: string): Promise<User[]> {
  return seedUsers.filter((u) => u.orgId === orgId);
}

export async function getUser(userId: string): Promise<User | null> {
  return seedUsers.find((u) => u.id === userId) ?? null;
}

export async function getCurrentUser(): Promise<User> {
  return seedUsers[0]; // TODO(backend): derive from session
}

// ─── Properties ───────────────────────────────────────────────────────────────

export async function getPropertiesByOrg(orgId: string): Promise<Property[]> {
  return seedProperties.filter((p) => p.orgId === orgId);
}

export async function getProperty(propertyId: string): Promise<Property | null> {
  return seedProperties.find((p) => p.id === propertyId) ?? null;
}

// ─── Templates ────────────────────────────────────────────────────────────────

export async function getTemplatesByOrg(orgId: string): Promise<Template[]> {
  return [seedTemplate, seedMoveInTemplate].filter((t) => t.orgId === orgId);
}

export async function getTemplate(templateId: string): Promise<Template | null> {
  return [seedTemplate, seedMoveInTemplate].find((t) => t.id === templateId) ?? null;
}

export async function saveTemplate(template: Template): Promise<Template> {
  // TODO(backend): persist to database
  console.warn("[mock] saveTemplate — changes are not persisted", template.id);
  return { ...template, updatedAt: new Date().toISOString() };
}

// ─── Inspections ──────────────────────────────────────────────────────────────

const _inspections: Inspection[] = [seedMoveOutInspection, seedMoveInInspection];

export async function getInspectionsByOrg(orgId: string): Promise<Inspection[]> {
  return _inspections.filter((i) => i.orgId === orgId);
}

export async function getInspection(inspectionId: string): Promise<Inspection | null> {
  return _inspections.find((i) => i.id === inspectionId) ?? null;
}

export async function saveInspection(inspection: Inspection): Promise<Inspection> {
  // TODO(backend): persist to database
  const idx = _inspections.findIndex((i) => i.id === inspection.id);
  if (idx !== -1) _inspections[idx] = inspection;
  return inspection;
}

// ─── Reports ──────────────────────────────────────────────────────────────────

const _reports: Report[] = [seedReport];

export async function getReportsByOrg(orgId: string): Promise<Report[]> {
  return _reports.filter((r) => r.orgId === orgId);
}

export async function getReportByInspection(inspectionId: string): Promise<Report | null> {
  return _reports.find((r) => r.inspectionId === inspectionId) ?? null;
}

export async function getReport(reportId: string): Promise<Report | null> {
  return _reports.find((r) => r.id === reportId) ?? null;
}
