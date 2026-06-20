# Traction operator setup

## Status

The repository runs end-to-end in **LOCAL MOCK** mode without credentials: URL ingestion, Product DNA, deterministic campaign generation, approve/reject, inline editing, draft persistence, Activity, contract tests, and honest disabled states all work. Local mode does not publish, create a wallet, deploy contracts, or claim settlement.

The live adapters are implemented but require accounts and user-controlled actions:

| Capability | You provide/do | Traction already does |
| --- | --- | --- |
| Live image generation | Cloudflare account ID and scoped Workers AI token | Calls `@cf/black-forest-labs/flux-1-schnell`; stores prompt/model/seed/options/assets |
| Embedded wallet | Privy App ID and optional client ID; user signs in | Creates a user-controlled EVM wallet on Monad Testnet; backend never gets the signing key |
| Performance escrow | Fund a disposable testnet deployer, broadcast reviewed script, copy five addresses | Deploy script, contracts, wallet funding flow, explorer links, settlement invariants |
| X publishing | X developer Web App client ID/secret, exact callback, API access/credits | OAuth 2.0 PKCE, encrypted HttpOnly tokens, refresh, media upload, post ID/URL storage |
| Production identity/data | Choose auth plus Postgres/object storage | Local owner boundary and atomic dev JSON store; these are deliberately not represented as production-ready |

## Run locally

Requirements: Node.js 22 LTS, Corepack/pnpm, and Foundry for contract work.

```bash
cp .env.example .env.local
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:3000`. Use `127.0.0.1`, not `localhost`, so the application origin matches the X callback configuration.

Verification commands:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
cd contracts
forge fmt --check
forge test -vvv
```

## 1. Cloudflare Workers AI images

Cloudflare currently includes 10,000 Workers AI neurons per day at no charge and lists FLUX.1-schnell directly. Pricing can change; verify the [Workers AI pricing page](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [model page](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) before a demo.

1. Create/sign in to a Cloudflare account.
2. Copy the account ID from the dashboard.
3. Create a narrowly scoped API token that can invoke Workers AI for that account.
4. Set:

```dotenv
IMAGE_GENERATION_PROVIDER=cloudflare
CF_ACCOUNT_ID=your_account_id
CLOUDFLARE_AI_API_TOKEN=your_scoped_token
CLOUDFLARE_AI_MODEL=@cf/black-forest-labs/flux-1-schnell
```

Restart the dev server. Generated candidates must show `LIVE / CLOUDFLARE`, not `LOCAL MOCK`. If Cloudflare rejects a request or quota is exhausted, Traction returns the real failure; it does not silently substitute an image while claiming live generation.

## 2. Privy embedded wallet

Privy’s [React setup](https://docs.privy.io/basics/react/setup) requires an App ID and supports automatic embedded EVM wallet creation.

1. Create a Privy application.
2. Add `http://127.0.0.1:3000` as an allowed local origin.
3. Copy the App ID and, if using an app client, its client ID.
4. Set:

```dotenv
NEXT_PUBLIC_PRIVY_APP_ID=your_app_id
NEXT_PUBLIC_PRIVY_CLIENT_ID=your_optional_client_id
```

The current client-side flow does not use `PRIVY_APP_SECRET`; do not add it unless a later authenticated server adapter requires it. Users explicitly sign allowance and campaign-funding transactions.

## 3. Monad Testnet contracts

Network configuration is already set to chain ID `10143`, RPC `https://testnet-rpc.monad.xyz`, and explorer `https://testnet.monadvision.com`. Re-check the [official Monad docs](https://docs.monad.xyz/) before deployment.

Use a new testnet-only encrypted keystore. Never paste a mainnet key into chat or commit it. The local wallet created for this project lives outside the repository at `~/Desktop/desktopdev_creds/monad_wallet`; its public address is in `address.txt`, while the keystore and password are owner-readable only.

```bash
cd contracts
export MONAD_TESTNET_RPC_URL=https://testnet-rpc.monad.xyz
export DEPLOYER_ADDRESS=0xyour_testnet_deployer
export PERFORMANCE_REPORTER_ADDRESS="$DEPLOYER_ADDRESS"
export DEPLOYER_KEYSTORE=/absolute/path/to/keystore
export DEPLOYER_PASSWORD_FILE=/absolute/path/to/keystore-password.txt

# Simulation only
forge script script/DeployMonadTestnet.s.sol:DeployMonadTestnet \
  --rpc-url monad_testnet \
  --sender "$DEPLOYER_ADDRESS" \
  --keystore "$DEPLOYER_KEYSTORE" \
  --password-file "$DEPLOYER_PASSWORD_FILE"

# Only after reviewing the simulation
forge script script/DeployMonadTestnet.s.sol:DeployMonadTestnet \
  --rpc-url monad_testnet \
  --sender "$DEPLOYER_ADDRESS" \
  --keystore "$DEPLOYER_KEYSTORE" \
  --password-file "$DEPLOYER_PASSWORD_FILE" \
  --broadcast
```

Copy successful deployment addresses into `.env.local`:

```dotenv
NEXT_PUBLIC_MOCK_STABLECOIN_ADDRESS=0x...
NEXT_PUBLIC_PERFORMANCE_ORACLE_ADDRESS=0x...
NEXT_PUBLIC_CONVERSION_REGISTRY_ADDRESS=0x...
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS=0x...
NEXT_PUBLIC_AGENT_TREASURY_ADDRESS=0x...
```

Do not set placeholder addresses. Mint test mUSDC to the user wallet, fund it with testnet MON for gas, and verify every address and transaction on the explorer. Deployment and faucet funding are external actions the repository cannot perform without your funded signer and approval.

### What Monad proves

The campaign owner prefunds a maximum payout. The escrow cannot pay above that cap or settle twice. A campaign binds an approved content hash in the conversion registry. Each visitor wallet may register once and can be required to send a minimum economic value. The finalized registry count and evidence hash are read by an allowlisted oracle path; settlement releases the base fee plus reached conversion tiers and returns the unused budget.

This proves campaign terms, funding, wallet actions, cumulative conversion evidence, and settlement. It does **not** prove one wallet equals one human, or make X impressions trustless.

## 4. X OAuth and publishing

Create a confidential X **Web App** and enable OAuth 2.0 Authorization Code with PKCE. X requires exact callback matching. For local development register:

```text
http://127.0.0.1:3000/api/connectors/x/callback
```

Set:

```dotenv
APP_BASE_URL=http://127.0.0.1:3000
X_CLIENT_ID=your_client_id
X_CLIENT_SECRET=your_client_secret
X_REDIRECT_URI=http://127.0.0.1:3000/api/connectors/x/callback
X_TOKEN_ENCRYPTION_KEY=a_long_random_secret_generated_locally
X_MEDIA_UPLOAD_ENABLED=true
```

Generate the encryption key locally, for example with `openssl rand -base64 48`; do not send it to anyone. Minimal consent is `tweet.read tweet.write users.read offline.access`. `offline.access` is used for refresh tokens. X’s [current OAuth scope table](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code) separately requires `media.write` for image upload, so Traction requests it only when `X_MEDIA_UPLOAD_ENABLED=true`. Reconnect X after changing scopes.

X API access and pricing are controlled by X. Obtain the required developer access/credits in your account; the code cannot grant access or bypass billing.

## 5. Tracking and local persistence

For a local demo:

```dotenv
TRACKING_SIGNING_SECRET=a_different_long_random_secret
TRACTION_STORE_PATH=.data/traction-store.json
```

Signed tracked links bind the owner, creative ID, exact artifact hash, destination, issue time, and expiry. `.data` is gitignored. This JSON adapter is single-process demo persistence; use authenticated Postgres and object storage before public multi-user deployment.

## What is not complete without you

- No Monad deployment or contract address is claimed yet.
- No real X post is claimed yet.
- No live Cloudflare image is claimed until your token succeeds.
- Privy cannot create a wallet until your App ID and allowed origin are configured.
- The conversion contract exists and is tested, but the public conversion page and campaign-address handoff still need the deployed addresses and a funded campaign.
- X metrics ingestion/attestation and automated agent winner/B2 decisions remain planned.
- Production authentication, Postgres/object storage, rate limiting, and managed workflow retries remain required before public launch.

Read [TRACTION.md](./TRACTION.md) first for canonical scope and architecture, [brand.md](./brand.md) for visual rules, and [contracts/README.md](./contracts/README.md) for contract commands.
