# Release and monetization policy

## Current phase – free test release

- Game is free to install and play.
- The in-game balance is displayed in **€** but is fictional game currency only. It has no real-world monetary value, cannot be withdrawn or transferred, and does not represent actual euros. Balances, rewards and item prices are stored as integer euro cents. Each collected bottle/can grants €0.25 in-game.
- No payment screen, checkout, in-app billing SDK, payment endpoint or real-money purchase is active.
- No weekly promotion is active.
- Progress, balance, equipment and best distance are stored locally on the device; there is no game account or cloud synchronization.

## Later phase – only after an extended free release

The following are planned, not implemented:

- Optional purchases of virtual game currency with real money (not active in this test phase). The in-game € display must remain clearly separated from actual payment prices and must never imply that the fictional balance is real money.
- A recurring weekly promotion with a 50% discount.
- Clear display of base price, discounted price, validity period and regional currency.
- Native store billing, purchase verification, idempotent crediting, restore/refund handling and purchase support before production activation.

The later phase must remain feature-gated until the free release has run for a sufficiently long period and the payment, consumer-protection, tax, platform-policy and fraud controls have been checked. The 50% discount is a future campaign rule, not a current sale or an entitlement.

## Data handling

The Android app keeps save data in the app's local WebView storage. It does not send game balances, purchases or progress to a backend. Reinstalling or clearing app storage may delete local progress. Browser and Android saves are separate and do not sync automatically.
