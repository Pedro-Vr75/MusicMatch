import { createServer } from 'node:http'
import { createApp } from './app.js'
import { config } from './config.js'
import { createSocketServer } from './realtime/socket.js'

const app = createApp()
const httpServer = createServer(app)
createSocketServer(httpServer) // Socket.IO comparte el puerto con la API

httpServer.listen(config.PORT, () => {
  console.log(`MusicMatch API escuchando en http://localhost:${config.PORT}`)
  console.log(`Integración con Spotify: ${config.SPOTIFY_ENABLED ? 'activada' : 'desactivada'}`)
})
