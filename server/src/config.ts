function required(name: string, minLength = 1) {
  const value = process.env[name]?.trim()
  if (!value || value.length < minLength) throw new Error(`Set ${name} (at least ${minLength} characters). See server/env.example.`)
  return value
}

export const config = {
  databaseUrl: required('DATABASE_URL'),
  serviceToken: required('BACKEND_SERVICE_TOKEN', 32),
  port: Number(process.env.PORT ?? 4000),
  sessionMinutes: 60,
  maxFailedLogins: 5,
  lockMinutes: 15,
}
