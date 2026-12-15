// Seeker-specific reads on mainnet: the Seeker Genesis Token (SGT) and SKR.
// The SGT check is Solana Mobile's reference check (solana-mobile-dev-skill,
// seeker-genesis-token/references/sgt-verification.md): mint authority, metadata pointer
// authority and address, and token group membership must all match.
// Here it only drives a badge; it grants nothing, so it does not need the server-side
// Sign-In-With-Solana proof that gating access would.
import { Connection, PublicKey } from '@solana/web3.js'
import { getMetadataPointerState, getTokenGroupMemberState, TOKEN_2022_PROGRAM_ID, unpackMint } from '@solana/spl-token'
import { MAINNET_RPC } from './config'

export const SGT_MINT_AUTHORITY = 'GT2zuHVaZQYZSyQMgJPLzvkmyztfyXg2NJunqFp4p3A4'
export const SGT_GROUP = 'GT22s89nU4iWFkNXj1Bw6uYhJJWDRPpShHt4Bk8f99Te'
export const SKR_MINT = 'SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3'

/** Returns the mint of the Seeker Genesis Token the wallet holds, or null. */
export async function seekerGenesisToken(owner: PublicKey): Promise<string | null> {
  const c = new Connection(MAINNET_RPC, 'confirmed')
  const { value } = await c.getParsedTokenAccountsByOwner(owner, { programId: TOKEN_2022_PROGRAM_ID })
  const mints = value
    .map((a) => (a.account.data as { parsed?: { info?: { mint?: string } } }).parsed?.info?.mint)
    .filter((m): m is string => !!m)
    .map((m) => new PublicKey(m))
  for (let i = 0; i < mints.length; i += 100) {
    const batch = mints.slice(i, i + 100)
    const infos = await c.getMultipleAccountsInfo(batch)
    for (let j = 0; j < infos.length; j++) {
      const info = infos[j]
      if (!info) continue
      let mint
      try {
        mint = unpackMint(batch[j], info, TOKEN_2022_PROGRAM_ID)
      } catch {
        continue
      }
      const pointer = getMetadataPointerState(mint)
      const member = getTokenGroupMemberState(mint)
      if (
        mint.mintAuthority?.toBase58() === SGT_MINT_AUTHORITY &&
        pointer?.authority?.toBase58() === SGT_MINT_AUTHORITY &&
        pointer?.metadataAddress?.toBase58() === SGT_GROUP &&
        member?.group?.toBase58() === SGT_GROUP
      )
        return mint.address.toBase58()
    }
  }
  return null
}
