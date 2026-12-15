// Checks lib/seeker.ts against mainnet: `npx tsx scripts/check-seeker.ts <wallet>`
import { PublicKey } from '@solana/web3.js'
import { seekerGenesisToken } from '../lib/seeker'
seekerGenesisToken(new PublicKey(process.argv[2])).then((m) => console.log(m ?? 'no Seeker Genesis Token'))
