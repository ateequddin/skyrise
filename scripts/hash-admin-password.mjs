import { randomBytes, scrypt as scryptCallback } from 'node:crypto'
import { createInterface } from 'node:readline'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const adminEnvironmentNames = {
  ateeq: 'ADMIN_ATEEQ_PASSWORD_HASH',
  shoaib: 'ADMIN_SHOAIB_PASSWORD_HASH',
}

function askSecret(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal so the password can be entered without echo.')
  }
  process.stdout.write(prompt)
  process.stdin.setRawMode(true)
  process.stdin.resume()
  return new Promise((resolve, reject) => {
    let value = ''
    const finish = (error) => {
      process.stdin.removeListener('data', onData)
      process.stdin.setRawMode(false)
      process.stdin.pause()
      process.stdout.write('\n')
      if (error) reject(error)
      else resolve(value)
    }
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') {
          finish(new Error('Password hashing cancelled.'))
          return
        }
        if (character === '\r' || character === '\n') {
          finish()
          return
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1)
          continue
        }
        if (value.length < 200) value += character
      }
    }
    process.stdin.on('data', onData)
  })
}

try {
  const [usernameValue, ...extraArgs] = process.argv.slice(2)
  const username = usernameValue?.trim().toLowerCase()
  const environmentName = adminEnvironmentNames[username]
  if (!environmentName || extraArgs.length) {
    throw new Error('Usage: npm run admin:hash-password -- Ateeq|Shoaib')
  }

  const password = await askSecret('New passphrase (14-200 characters): ')
  const confirmation = await askSecret('Confirm passphrase: ')
  if (password.length < 14 || password.length > 200) {
    throw new Error('Choose a passphrase between 14 and 200 characters.')
  }
  if (password !== confirmation) throw new Error('The passphrases did not match.')

  const salt = randomBytes(16)
  const hash = await scrypt(password, salt, 64)
  console.info(`${environmentName}=${salt.toString('hex')}:${hash.toString('hex')}`)
  console.info('Store this hash in the server secret manager. Do not commit it to source control.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
