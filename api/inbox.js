import { createHandler } from '../server/handler.js'
import { repository } from '../server/records.js'
import { telegramService } from '../server/telegram.js'

const settings = repository(undefined, undefined, 's3nex/telegram-v1.json')
export default createHandler(repository(), process.env, telegramService(settings))
