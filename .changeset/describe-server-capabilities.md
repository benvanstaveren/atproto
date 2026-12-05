---
'@atproto/pds': patch
'@atproto/api': patch
'@atproto/bsky': patch
'@atproto/ozone': patch
'@atproto/oauth-client-browser-example': patch
---

Add an optional `capabilities` object to `com.atproto.server.describeServer` output, reporting which features the server's software implements and whether each is switched on.
