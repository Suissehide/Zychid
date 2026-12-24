import type { FastifyReply, FastifyRequest } from 'fastify'

import { SESSION_DAYS } from '../../domain/sessions'

/** Le préfixe __Host- empêche un autre sous-domaine de poser ou d'écraser le cookie. */
const cookieName = (origin: string, name: string) =>
  origin.startsWith('https:') ? `__Host-${name}` : name

const options = (origin: string, maxAge: number) => ({
  path: '/',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: origin.startsWith('https:'),
  maxAge,
})

export const readCookie = (
  request: FastifyRequest,
  origin: string,
  name: string,
) => request.cookies[cookieName(origin, name)]

export const writeCookie = (
  reply: FastifyReply,
  origin: string,
  name: string,
  value: string,
  maxAge: number,
) => reply.setCookie(cookieName(origin, name), value, options(origin, maxAge))

export const dropCookie = (reply: FastifyReply, origin: string, name: string) =>
  reply.clearCookie(cookieName(origin, name), options(origin, 0))

export const SESSION = 'zychid-session'
export const SESSION_SECONDS = SESSION_DAYS * 24 * 60 * 60
