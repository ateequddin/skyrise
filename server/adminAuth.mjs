import { createHash, createHmac, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const dummySalt = Buffer.alloc(16, 7)
const dummyHash = Buffer.alloc(64)
export const adminSessionDurationMs = 8 * 60 * 60 * 1000
export const adminUsernames = ['Ateeq', 'Shoaib']

function credentialFingerprint(salt, hash) {
  return createHash('sha256').update(`${salt}:${hash}`).digest('hex')
}

export function loadAdminCredentials(env = process.env) {
  const credentials = new Map()
  for (const username of adminUsernames) {
    const envName = `ADMIN_${username.toUpperCase()}_PASSWORD_HASH`
    const value = env[envName]?.trim() ?? ''
    const match = /^([a-f0-9]{32}):([a-f0-9]{128})$/i.exec(value)
    if (!match) {
      throw new Error(`${envName} must contain a salted scrypt hash. Generate it with npm run admin:hash-password -- ${username}.`)
    }
    const salt = match[1].toLowerCase()
    const hash = match[2].toLowerCase()
    credentials.set(username.toLowerCase(), {
      username,
      salt: Buffer.from(salt, 'hex'),
      hash: Buffer.from(hash, 'hex'),
      fingerprint: credentialFingerprint(salt, hash),
    })
  }
  return credentials
}

export function loadAdminSessionSecret(env = process.env, isProduction = env.NODE_ENV === 'production') {
  const secret = env.ADMIN_SESSION_SECRET?.trim()
  if (!secret && isProduction) {
    throw new Error('ADMIN_SESSION_SECRET must be set to a random secret of at least 32 characters in production.')
  }
  if (secret && secret.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET must be at least 32 characters.')
  }
  return secret || randomBytes(32).toString('hex')
}

export async function verifyAdminPassword(usernameValue, password, credentials) {
  const username = typeof usernameValue === 'string' ? usernameValue.trim().toLowerCase() : ''
  const admin = credentials.get(username)
  const supplied = await scrypt(typeof password === 'string' ? password : '', admin?.salt ?? dummySalt, 64)
  const matches = timingSafeEqual(admin?.hash ?? dummyHash, supplied)
  return admin && matches ? admin : null
}

export function createAdminSession(admin, secret, instanceId, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({
    sub: admin.username,
    exp: now + adminSessionDurationMs,
    sid: randomUUID(),
    credential: admin.fingerprint,
    instance: instanceId,
  })).toString('base64url')
  const signature = createHmac('sha256', secret).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

export function verifyAdminSession(token, credentials, secret, instanceId, revokedSessions = new Map(), now = Date.now()) {
  if (typeof token !== 'string' || token.length > 1024) return null
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra !== undefined) return null

  const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('base64url'))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null

  let session
  try {
    session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (
    typeof session.sub !== 'string'
    || !Number.isSafeInteger(session.exp)
    || session.exp <= now
    || typeof session.sid !== 'string'
    || typeof session.credential !== 'string'
    || session.instance !== instanceId
  ) return null

  for (const [id, expiry] of revokedSessions) {
    if (expiry <= now) revokedSessions.delete(id)
  }
  if (revokedSessions.has(session.sid)) return null

  const admin = credentials.get(session.sub.toLowerCase())
  if (!admin || admin.username !== session.sub || admin.fingerprint !== session.credential) return null
  return { username: admin.username, id: session.sid, expiresAt: session.exp }
}
