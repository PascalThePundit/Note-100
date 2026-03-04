import crypto from "crypto";

export function generateRepCode(department: string) {
  return `REP-${department}-${crypto.randomBytes(3).toString("hex")}`;
}

export function generateFacultyCode(faculty: string) {
  return `FAC-${faculty}-${crypto.randomBytes(3).toString("hex")}`;
}
