import { createHandler } from '../server/handler.js'
import { repository } from '../server/records.js'

export default createHandler(repository())
