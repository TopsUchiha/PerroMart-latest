import { app } from './app.ts'
import { config } from './config.ts'

app.listen(config.port, () => console.log(`PerroMart server listening on port ${config.port}`))
