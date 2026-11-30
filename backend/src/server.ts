import { createApp } from './app.js'
import { config } from './config.js'

const app = createApp()

app.listen(config.PORT, () => {
  console.log(`MusicMatch API escuchando en http://localhost:${config.PORT}`)
  console.log(`Integración con Spotify: ${config.SPOTIFY_ENABLED ? 'activada' : 'desactivada'}`)
})
