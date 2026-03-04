export const ROLE_PERMISSIONS = {
  ADMIN: [
    'MANAGE_USERS',
    'VIEW_ANALYTICS',
    'RESET_DEVICE',
    'MANAGE_PAYMENTS',
    'VIEW_MODERATION',
    'VIEW_AI_STATS',
    'VIEW_FINANCIALS',
    'VIEW_DEVICE_LOCKS',
  ],
  FACULTY_HEAD: [
    'MODERATE_CONTENT',
    'MANAGE_ANONYMOUS_EVENTS',
    'VIEW_FACULTY_STATS',
    'BAN_USER',
  ],
  COURSE_REP: [
    'UPLOAD_NOTES',
    'UPLOAD_PAST_QUESTIONS',
    'MODERATE_COURSE_CHAT',
  ],
  STUDENT: [
    'VIEW_NOTES',
    'VIEW_SOCIAL',
    'USE_AI',
  ],
};

export function hasPermission(role: string, action: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(action);
}
