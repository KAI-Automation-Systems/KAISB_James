import { createClient } from '@libsql/client'
import { config } from '../config'
import { createTablesSql } from './schema'

const client = createClient({ url: 'file:' + config.DB_PATH })

export async function initDb(): Promise<void> {
  for (const sql of createTablesSql) {
    await client.execute(sql)
  }
}

export default client

