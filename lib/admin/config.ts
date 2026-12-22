/**
 * The admin area is closed unless ADMIN_DEMO_MODE=true. There is no real sign-in yet,
 * so demo mode must only ever expose sample data and must never save anything.
 */
export const isAdminDemoEnabled = () => process.env.ADMIN_DEMO_MODE === 'true'
