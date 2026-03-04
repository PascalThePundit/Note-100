import { Role } from "@prisma/client";

/**
 * Check if a user has administrative privileges
 * @param role User's role
 * @returns boolean indicating if user has admin access
 */
export const isAdmin = (role: Role) =>
  role === "COURSEREP" || role === "FACULTYHEAD" || role === "DEVELOPER";

/**
 * Check if a user can upload notes
 * @param role User's role
 * @returns boolean indicating if user can upload notes
 */
export const canUploadNotes = (role: Role) =>
  role === "COURSEREP" || role === "FACULTYHEAD" || role === "DEVELOPER";

/**
 * Check if a user can manage course rep codes
 * @param role User's role
 * @returns boolean indicating if user can manage rep codes
 */
export const canManageRepCodes = (role: Role) =>
  role === "FACULTYHEAD" || role === "DEVELOPER";

/**
 * Check if a user can approve notes
 * @param role User's role
 * @returns boolean indicating if user can approve notes
 */
export const canApproveNotes = (role: Role) =>
  role === "FACULTYHEAD" || role === "DEVELOPER";