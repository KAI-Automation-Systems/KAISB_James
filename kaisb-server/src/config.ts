import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (value == null || value.trim() === '') {
    throw new Error(`Missing required env var: ${name}`)
  }
  return value
}

const PORT = Number(process.env.PORT ?? 3001)

export const config = {
  PORT: Number.isFinite(PORT) ? PORT : 3001,
  OPENROUTER_API_KEY: requiredEnv('OPENROUTER_API_KEY'),
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL ?? 'anthropic/claude-sonnet-4.5',
  DB_PATH: process.env.DB_PATH ?? path.resolve(__dirname, '../../kaisb.sqlite'),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
} as const

