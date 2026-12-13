import assert from 'node:assert/strict'
import { randomBytes, scrypt as scryptCallback } from 'node:crypto'
import { promisify } from 'node:util'
import test from 'node:test'
import {
  createAdminSession,
  loadAdminCredentials,
  loadAdminSessionSecret,
  verifyAdminPassword,
  verifyAdminSession,
} from '../server/adminAuth.mjs'

const scrypt = promisify(scryptCallback)

async function setupCredentials() {
  const credentials = {}
  const username = 'Shoaib'
  const password = randomBytes(24).toString('base64url')
  const salt = randomBytes(16)
  const hash = await scrypt(password, salt, 64)
  credentials.ADMIN_SHOAIB_PASSWORD_HASH = `${salt.toString('hex')}:${hash.toString('hex')}`
  credentials.ADMIN_ATEEQ_PASSWORD_HASH = `${randomBytes(16).toString('hex')}:${randomBytes(64).toString('hex')}`
  return { credentials, password }
}

test('requires and authenticates only the Shoaib admin credential', async () => {
  const { credentials, password } = await setupCredentials()
  const admins = loadAdminCredentials(credentials)

  assert.deepEqual([...admins.keys()], ['shoaib'])
  assert.equal((await verifyAdminPassword('shoaib', password, admins)).username, 'Shoaib')
  assert.equal(await verifyAdminPassword('Ateeq', password, admins), null)
  assert.equal(await verifyAdminPassword('Shoaib', randomBytes(24).toString('base64url'), admins), null)
  assert.throws(() => loadAdminCredentials({}), /ADMIN_SHOAIB_PASSWORD_HASH/)
})

test('only Shoaib sessions remain valid and sessions expire or invalidate after a hash change', async () => {
  const { credentials, password } = await setupCredentials()
  const admins = loadAdminCredentials(credentials)
  const secret = randomBytes(32).toString('hex')
  const instance = 'test-instance'
  const now = Date.now()
  const admin = await verifyAdminPassword('Shoaib', password, admins)
  const token = createAdminSession(admin, secret, instance, now)
  const session = verifyAdminSession(token, admins, secret, instance, new Map(), now + 1)

  assert.equal(session.username, 'Shoaib')
  const legacyAteeqToken = createAdminSession({ username: 'Ateeq', fingerprint: 'legacy' }, secret, instance, now)
  assert.equal(verifyAdminSession(legacyAteeqToken, admins, secret, instance, new Map(), now + 1), null)
  assert.equal(verifyAdminSession(token, admins, secret, 'another-instance', new Map(), now + 1), null)
  assert.equal(verifyAdminSession(token, admins, secret, instance, new Map(), now + 8 * 60 * 60 * 1000), null)
  assert.equal(verifyAdminSession(`${token.slice(0, -1)}x`, admins, secret, instance), null)

  const revoked = new Map([[session.id, session.expiresAt]])
  assert.equal(verifyAdminSession(token, admins, secret, instance, revoked, now + 1), null)

  const newPassword = randomBytes(24).toString('base64url')
  const salt = randomBytes(16)
  const hash = await scrypt(newPassword, salt, 64)
  credentials.ADMIN_SHOAIB_PASSWORD_HASH = `${salt.toString('hex')}:${hash.toString('hex')}`
  assert.equal(verifyAdminSession(token, loadAdminCredentials(credentials), secret, instance), null)
})

test('requires a strong session secret for production', () => {
  assert.throws(() => loadAdminSessionSecret({}, true), /must be set/)
  assert.throws(() => loadAdminSessionSecret({ ADMIN_SESSION_SECRET: 'too-short' }, true), /at least 32/)
  assert.equal(loadAdminSessionSecret({ ADMIN_SESSION_SECRET: 'a'.repeat(32) }, true).length, 32)
})
