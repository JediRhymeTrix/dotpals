# Android companion and mobile client

## One Android repository, two deliverables

Create `JediRhymeTrix/dotpals-mobile` for the Kotlin Android code. Start with the companion as a build variant of the app. Add the standalone client as a second variant that shares pairing, notification handling, and Live Update code. Give the variants separate application IDs if they need to coexist for testing. Enable only one native notification registration per bridge on a phone during ordinary use.

Keep the bridge, PWA, story links, and bridge contract tests in the dotpals fork. Android builds, signing, phone tests, and Firebase configuration belong in `dotpals-mobile`. The PWA does not need an Android build to ship. The companion can open the PWA story link without duplicating its recap UI. The standalone variant owns the story screen and its own authenticated navigation.

## Prove Now Bar behavior first

Build the companion with two synthetic, user-started runs from one package. Use Android's public Live Updates API. No bridge changes or push sender are needed for this test.

Record the Galaxy model, Android version, and One UI build. Check the lock-screen Now Bar, the unlocked status chip, and the notification shade separately. Both cards must open the correct recap after unlock and a cold start. Updating or ending either run must leave the other intact. Google Sports is the visual reference, not proof that a regular app gets the same behavior. If only one run is promoted, offer one pinned run and separate tray entries. If none is promoted, keep tray notifications and do not advertise Now Bar for that build.

## Connect the companion to dotpals

- Pair to a bridge with a separate, revocable native device credential. Reuse the existing HTTPS pairing contract where it fits. Never transfer the credential to the PWA. The PWA uses its own pairing and opens `/#story/<encoded-session-id>` for the tracked session.
- Identify each notification by its pairing and run, not by the agent name. Verify that the bridge has a stable run ID before making it part of the native contract. Keep the session ID separately for the PWA link. If the PWA needs pairing or the bridge is offline, show that condition without opening a different agent.
- Send only meaningful state changes for explicitly tracked, finite runs. Use a trusted Firebase Cloud Messaging sender. Keep the PWA's existing Web Push separate. Deduplicate updates, reject older revisions, and expire cards if the final update is missed. Do not add a background stream or polling loop.
- Put generic status and an opaque activity reference in push. Fetch recap detail from the paired bridge. Never send desktop-only excerpts, credentials, or raw tool output to the phone through push or the paired feed.

## Finish the standalone client

- Pair each computer independently with QR codes. Store each credential with Android Keystore protection and keep its stream cursor and cache separate. Use one resumable stream per reachable bridge while the app is visible. Fetch a snapshot on a replay gap. Mark unreachable hosts stale.
- Render the compact notch recap with current state, recent requests, and test warnings. Share recap fixtures with the bridge so the Android and PWA versions agree. Every tap must open the exact pairing and run, or show that run as unavailable. Push delivery does not make the computer reachable; story detail still needs the configured HTTPS path, such as a LAN or VPN.
- Ship **Open story**, **Mute**, and **Stop tracking** actions first. Remote approvals are a separate contract. If added, require explicit opt-in and a live, still-pending request on the authorized bridge. Never queue approvals while offline.
- Before release, test two bridges with overlapping IDs, lock-screen taps, reordering, revocation, offline recovery, and notification permission denial. Measure idle battery use and screen-off push delivery on the Galaxy and a reference Android phone. Report those results separately from Now Bar promotion.