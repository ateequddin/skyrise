import { randomBytes, randomUUID, scrypt as scryptCallback } from 'node:crypto'
import { createInterface } from 'node:readline'
import { promisify } from 'node:util'
import { openDatabase } from '../server/database.mjs'

const scrypt = promisify(scryptCallback)

function ask(prompt) {
  const readline = createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => readline.question(prompt, (answer) => {
    readline.close()
    resolve(answer.trim())
  }))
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
          finish(new Error('Admin creation cancelled.'))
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

let database
try {
  const username = await ask('Admin username (3-80 letters, numbers, dot, dash or underscore): ')
  if (!/^[a-zA-Z0-9._-]{3,80}$/.test(username)) {
    throw new Error('Choose a username using 3-80 letters, numbers, dots, dashes or underscores.')
  }
  const password = await askSecret('Admin password (minimum 14 characters): ')
  const confirmation = await askSecret('Confirm password: ')
  if (password.length < 14 || password.length > 200) {
    throw new Error('Choose an admin password between 14 and 200 characters.')
  }
  if (password !== confirmation) throw new Error('The passwords did not match.')

  database = openDatabase()
  const salt = randomBytes(16)
  const passwordHash = await scrypt(password, salt, 64)
  database.prepare(`
    INSERT INTO admins (id, username, password_salt, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(randomUUID(), username, salt.toString('hex'), passwordHash.toString('hex'), new Date().toISOString())
  console.info(`Admin account "${username}" created.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  database?.close()
}
