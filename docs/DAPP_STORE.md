# Publishing to the Solana dApp Store

Status: ready apart from the steps only the owner can take (a release signing key, a publisher wallet with SOL, and the Publisher Portal account).

## Already in place

- Native Android app (Expo / React Native) built from the official Solana Mobile template. No web wrapper.
- Mobile Wallet Adapter connect and sign flow, tested on a real Android phone with Solflare and on the emulator with the Fake Wallet (Solana Mobile asks for Phantom and Solflare testing).
- Stable Android package name `app.fairexit.pocket`. The portal matches releases to the app by package name. It predates the rename and is kept so installed copies update in place.
- No keys in the app, and no gated content, so App Review needs no test account.
- Listing assets: app icon (`assets/images/icon.png`), four screenshots in `docs/screenshots/`, a demo video, and the description in the README.

## Owner steps

1. **Release signing key.** The dApp Store accepts only a release build signed with your own key. Debug-signed builds are rejected, and the CI APK is currently signed with Expo's debug key. Create a keystore (`keytool -genkeypair -storetype PKCS12 -keystore netback-release.jks -alias netback -keyalg RSA -keysize 4096 -validity 10000`), keep it backed up outside the repo, and sign the release APK with `apksigner sign --ks netback-release.jks <apk>`. Every future update must use the same key.
2. **Publisher Portal.** Create the publisher and the app at https://publish.solanamobile.com with a Solana wallet that holds a little SOL for the App and Release NFTs. Upload the listing assets above.
3. **Releases.** Later versions can go through the CLI: `npm install -g @solana-mobile/dapp-store-cli`, then `dapp-store --apk-file <signed apk> --keypair <publisher keypair.json> --whats-new "<notes>"` with `DAPP_STORE_API_KEY` set from the portal.

Sources: https://docs.solanamobile.com/dapp-publishing/prepare and https://docs.solanamobile.com/dapp-store/publishing-cli
