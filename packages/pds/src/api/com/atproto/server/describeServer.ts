import type { UriString } from '@atproto/lex-schema'
import type { DidString } from '@atproto/syntax'
import type { Server } from '@atproto/xrpc-server'
import type { ServerConfig } from '../../../../config/index.js'
import type { AppContext } from '../../../../context.js'
import { com } from '../../../../lexicons/index.js'

export default function (server: Server, ctx: AppContext) {
  // Derived from config only, so computed once.
  const capabilities = describeCapabilities(ctx.cfg)

  server.add(com.atproto.server.describeServer, () => {
    const did = ctx.cfg.service.did as DidString
    const availableUserDomains = ctx.cfg.identity.serviceHandleDomains
    const inviteCodeRequired = ctx.cfg.invites.required
    const blobUploadLimit = ctx.cfg.service.blobUploadLimit
    const privacyPolicy = ctx.cfg.service.privacyPolicyUrl as UriString
    const termsOfService = ctx.cfg.service.termsOfServiceUrl as UriString
    const contactEmailAddress = ctx.cfg.service.contactEmailAddress

    return {
      encoding: 'application/json' as const,
      body: {
        did,
        availableUserDomains,
        inviteCodeRequired,
        blobUploadLimit,
        links: { privacyPolicy, termsOfService },
        contact: {
          email: contactEmailAddress,
        },
        capabilities,
      },
    }
  })
}

/**
 * Only features this software implements get a key: a feature it lacks is
 * left out rather than reported as disabled. Nothing per-account or secret.
 */
export function describeCapabilities(
  cfg: ServerConfig,
): com.atproto.server.describeServer.Capabilities {
  const email = cfg.email != null
  const { acceptingImports, maxImportSize, blobUploadLimit } = cfg.service
  return {
    spaces: { enabled: cfg.spacesMigration.state !== 'disabled' },
    email: { enabled: email },
    // Sign-in codes are sent by email.
    twoFactorEmail: { enabled: email },
    appPasswords: { enabled: true },
    // Behind an entryway, the entryway is the authorization server.
    oauth: { enabled: true },
    importRepo: {
      enabled: acceptingImports,
      // Without its own limit, importRepo gets the server-wide blob limit.
      maxBytes: maxImportSize ?? blobUploadLimit,
    },
    // Behind an entryway, only the entryway may call createAccount.
    accountMigration: { incoming: !cfg.entryway && acceptingImports },
  }
}
