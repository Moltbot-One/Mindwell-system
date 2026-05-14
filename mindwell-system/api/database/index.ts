import { createDatabase, initTables, seedData } from './init.js'

const db = createDatabase()
initTables(db)
seedData(db)

export default db
