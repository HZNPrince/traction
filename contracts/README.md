# Traction contracts

Foundry package for the Traction MVP performance-payment boundary.

## Contracts

- `MockUSDC`: six-decimal test token. It is not an official Monad asset.
- `PerformanceOracle`: authorized reporters commit monotonic performance and finalize one evidence hash.
- `CampaignFactory`: deploys and atomically prefunds one escrow per campaign.
- `PerformanceEscrow`: pays the base fee plus cumulative reached tiers, capped by prefunding; refunds the remainder or the full amount after expiry.
- `AgentTreasury`: receives earnings and limits each reinvestment to a configured share of its current token balance.

The package has not been deployed. Addresses must not be added to application configuration until a real Monad Testnet deployment succeeds.

## Commands

```bash
forge fmt --check
forge test -vvv
forge test --match-test testFuzzTierBoundaries
```

## Monad Testnet deployment

Official network coordinates used by the application:

- Chain ID: `10143`
- RPC: `https://testnet-rpc.monad.xyz`
- Explorer: `https://testnet.monadvision.com`

Set secrets outside the repository:

```bash
export MONAD_TESTNET_RPC_URL=https://testnet-rpc.monad.xyz
export DEPLOYER_PRIVATE_KEY=...
export PERFORMANCE_REPORTER_ADDRESS=0x...
```

Dry-run before broadcasting:

```bash
forge script script/DeployMonadTestnet.s.sol:DeployMonadTestnet \
  --rpc-url monad_testnet
```

Broadcast only from a funded testnet deployer after reviewing the simulation:

```bash
forge script script/DeployMonadTestnet.s.sol:DeployMonadTestnet \
  --rpc-url monad_testnet \
  --broadcast
```

Never commit private keys, broadcast artifacts, or inferred deployment addresses.
