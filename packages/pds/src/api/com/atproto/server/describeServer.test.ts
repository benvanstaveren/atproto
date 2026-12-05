import { describe, expect, test } from 'vitest'
import { type ServerEnvironment, envToCfg } from '../../../../config/index.js'
import { com } from '../../../../lexicons/index.js'
import { describeCapabilities } from './describeServer.js'

const baseEnv: ServerEnvironment = { blobstoreDiskLocation: '/tmp/blobs' }

const entrywayEnv: ServerEnvironment = {
  entrywayUrl: 'https://entryway.invalid',
  entrywayDid: 'did:web:entryway.invalid',
  entrywayJwtVerifyKeyK256PublicKeyHex:
    '0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798',
  entrywayPlcRotationKey:
    'did:key:zQ3shP2mWsZYWgvgM11GKcFhhYYBf9bYfcEb5Swm3zHCVZsz9',
}

const emailEnv: ServerEnvironment = {
  emailSmtpUrl: 'smtp://user:pass@smtp.invalid:587',
  emailFromAddress: 'noreply@pds.invalid',
}

describe(describeCapabilities, () => {
  test.each([
    {
      note: 'defaults',
      env: {},
      expected: {
        spaces: { enabled: true },
        email: { enabled: false },
        twoFactorEmail: { enabled: false },
        appPasswords: { enabled: true },
        oauth: { enabled: true },
        importRepo: { enabled: true },
        accountMigration: { incoming: true },
      },
    },
    {
      note: 'email configured',
      env: emailEnv,
      expected: {
        email: { enabled: true },
        twoFactorEmail: { enabled: true },
      },
    },
    {
      note: 'spaces migration disabled',
      env: { spacesMigration: 'disabled' },
      expected: { spaces: { enabled: false } },
    },
    {
      note: 'spaces migration complete',
      env: { spacesMigration: 'complete' },
      expected: { spaces: { enabled: true } },
    },
    {
      note: 'import size limit',
      env: { maxImportSize: 100_000_000 },
      expected: { importRepo: { enabled: true, maxBytes: 100_000_000 } },
    },
    {
      note: 'import size falls back to the blob upload limit',
      env: { blobUploadLimit: 50_000_000 },
      expected: { importRepo: { enabled: true, maxBytes: 50_000_000 } },
    },
    {
      note: 'import size falls back to the default blob upload limit',
      env: {},
      expected: { importRepo: { enabled: true, maxBytes: 5 * 1024 * 1024 } },
    },
    {
      note: 'not accepting imports',
      env: { acceptingImports: false },
      expected: {
        importRepo: { enabled: false },
        accountMigration: { incoming: false },
      },
    },
    {
      note: 'behind an entryway',
      env: entrywayEnv,
      expected: {
        oauth: { enabled: true },
        importRepo: { enabled: true },
        accountMigration: { incoming: false },
      },
    },
  ] satisfies {
    note: string
    env: ServerEnvironment
    expected: com.atproto.server.describeServer.Capabilities
  }[])('$note', ({ env, expected }) => {
    const capabilities = describeCapabilities(envToCfg({ ...baseEnv, ...env }))
    expect(capabilities).toMatchObject(expected)
    expect(
      com.atproto.server.describeServer.capabilities.$matches(capabilities),
    ).toBe(true)
  })
})
