import type { PublicUser } from '../services/auth.js'

declare global {
  namespace Express {
    interface Request {
      /** Usuario con sesión iniciada. Lo rellena el middleware loadSession. */
      user?: PublicUser
      sessionToken?: string
      sessionId?: string
    }
  }
}

export {}
