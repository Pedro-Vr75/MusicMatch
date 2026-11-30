import { Router } from 'express'
import { z } from 'zod'
import { currentUser, requireAuth } from '../middleware/auth.js'
import {
  addPreference,
  importPreferences,
  deletePreference,
  listPreferences,
  replacePreferences,
  updatePreference,
} from '../services/preferences.js'
import {
  createPreferenceSchema,
  importPreferencesSchema,
  replacePreferencesSchema,
  updatePreferenceSchema,
} from '../validators/preferences.js'

export const preferencesRouter = Router()
preferencesRouter.use(requireAuth)

const idParam = z.object({ id: z.string().uuid() })

preferencesRouter.get('/', async (req, res) => {
  res.json({ items: await listPreferences(currentUser(req).id) })
})

preferencesRouter.post('/', async (req, res) => {
  const input = createPreferenceSchema.parse(req.body)
  res.status(201).json({ item: await addPreference(currentUser(req).id, input) })
})

// Reemplaza la lista completa. source=SPOTIFY marca que los elementos vienen de una importación.
preferencesRouter.put('/', async (req, res) => {
  const { items } = replacePreferencesSchema.parse(req.body)
  const source = req.query.source === 'SPOTIFY' ? 'SPOTIFY' : 'MANUAL'
  res.json({ items: await replacePreferences(currentUser(req).id, items, source) })
})

// Guarda lo que el usuario confirmó de una importación desde Spotify.
preferencesRouter.post('/import', async (req, res) => {
  const { mode, items } = importPreferencesSchema.parse(req.body)
  res.json({ items: await importPreferences(currentUser(req).id, items, mode, 'SPOTIFY') })
})

preferencesRouter.patch('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params)
  const patch = updatePreferenceSchema.parse(req.body)
  res.json({ item: await updatePreference(currentUser(req).id, id, patch) })
})

preferencesRouter.delete('/:id', async (req, res) => {
  const { id } = idParam.parse(req.params)
  await deletePreference(currentUser(req).id, id)
  res.status(204).end()
})
