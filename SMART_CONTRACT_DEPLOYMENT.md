# Smart Contract Deployment Guide - Monad

Deploy the Traction campaign factory contract on Monad testnet.

## Prerequisites

```bash
# Install Foundry (Solidity development framework)
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Or using npm
npm install -g foundry

# Verify installation
forge --version
```

## Setup

### 1. Install Dependencies

```bash
cd contracts
forge install OpenZeppelin/openzeppelin-contracts
```

### 2. Create `.env` file

```bash
cp .env.example .env
```

Edit `.env`:
```env
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
MONAD_CHAIN_ID=10143
DEPLOYER_PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_key  # Optional for verification

# Stablecoin address (USDC or similar on Monad testnet)
STABLECOIN_ADDRESS=0x...

# Oracle address (your bot or contract that updates metrics)
ORACLE_ADDRESS=0x...
```

### 3. Get Monad Testnet Funds

1. Go to: https://testnet-faucet.monad.xyz
2. Connect wallet
3. Request MONAD tokens (test funds)

## Compilation

```bash
# Compile all contracts
forge build

# Check for errors
forge build --verify

# Get contract ABI
forge inspect TractionCampaignFactory abi
```

## Deployment

### Option 1: Deploy to Monad Testnet

```bash
# Set environment variables
export MONAD_RPC_URL="https://testnet-rpc.monad.xyz"
export MONAD_CHAIN_ID=10143
export DEPLOYER_PRIVATE_KEY="0x..."  # Your private key
export STABLECOIN_ADDRESS="0x..."
export ORACLE_ADDRESS="0x..."

# Deploy the contract
forge create contracts/TractionCampaignFactory.sol:TractionCampaignFactory \
  --rpc-url $MONAD_RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --constructor-args $STABLECOIN_ADDRESS $ORACLE_ADDRESS \
  --verify \
  --verifier etherscan \
  --etherscan-api-key $ETHERSCAN_API_KEY

# Output will show deployed contract address
# Save this for later use
```

### Option 2: Using Hardhat (Alternative)

```bash
# Install Hardhat
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# Initialize
npx hardhat

# Create deployment script
cat > scripts/deploy.js << 'EOF'
const hre = require("hardhat");

async function main() {
  const STABLECOIN = "0x...";  // USDC or mock stablecoin
  const ORACLE = "0x...";      // Your oracle address

  const TractionFactory = await hre.ethers.getContractFactory("TractionCampaignFactory");
  const contract = await TractionFactory.deploy(STABLECOIN, ORACLE);
  await contract.waitForDeployment();

  console.log("TractionCampaignFactory deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
EOF

# Deploy
npx hardhat run scripts/deploy.js --network monad-testnet
```

## Testing

```bash
# Run tests
forge test

# With verbosity
forge test -v

# Run specific test
forge test --match testCreateCampaign
```

### Write a Test File

Create `test/TractionCampaignFactory.t.sol`:

```solidity
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../contracts/TractionCampaignFactory.sol";

contract TractionCampaignFactoryTest is Test {
    TractionCampaignFactory factory;
    address stablecoin = address(0x1234);
    address oracle = address(0x5678);

    function setUp() public {
        factory = new TractionCampaignFactory(stablecoin, oracle);
    }

    function testCreateCampaign() public {
        // Mock test implementation
        assert(address(factory) != address(0));
    }
}
```

## Integration with Traction App

### 1. Update Environment Variables

Add to `.env.local`:
```env
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS=0xDeployedContractAddress
NEXT_PUBLIC_MOCK_STABLECOIN_ADDRESS=0xStablecoinAddress
NEXT_PUBLIC_PERFORMANCE_ORACLE_ADDRESS=0xOracleAddress
```

### 2. Create Web3 Integration

Create `src/lib/monad-contracts.ts`:

```typescript
import { createPublicClient, http } from "viem";
import { monad } from "viem/chains";

export const monadClient = createPublicClient({
  chain: monad,
  transport: http(process.env.NEXT_PUBLIC_MONAD_RPC_URL),
});

export const CAMPAIGN_FACTORY_ADDRESS = 
  process.env.NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS as `0x${string}`;

export async function createCampaign(
  productName: string,
  contentHash: string,
  fundAmount: bigint,
) {
  // Implementation using wagmi/ethers
}
```

### 3. Connect to Wallet

Use Privy + wagmi for seamless integration:

```typescript
import { useAccount, useContractWrite } from "wagmi";
import { usePrivy } from "@privy-io/react-auth";

export function useCampaignFactory() {
  const { user, ready } = usePrivy();
  const { address } = useAccount();

  // Your contract interaction logic
}
```

## Verification

### 1. Check Deployment

```bash
# Get contract details
curl https://testnet-rpc.monad.xyz \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getCode",
    "params": ["0xContractAddress", "latest"],
    "id": 1
  }'
```

### 2. Monitor on Block Explorer

Visit: https://testnet.monadvision.com

Search for your contract address and verify:
- ✅ Code is deployed
- ✅ Transactions are recorded
- ✅ Functions are callable

### 3. Test Interaction

```bash
# Call a read function
cast call 0xContractAddress \
  "campaignCounter()(uint256)" \
  --rpc-url https://testnet-rpc.monad.xyz
```

## Common Issues

### Issue: "Insufficient funds"
**Solution**: Get more MONAD from faucet
```bash
curl https://testnet-faucet.monad.xyz/api/faucet \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"address": "0xYourAddress"}'
```

### Issue: "Transaction reverted"
**Solution**: Check:
1. Stablecoin address is correct
2. Oracle address is valid
3. Enough gas (set --gas-limit manually)

### Issue: "Contract not verified"
**Solution**: Verify after deployment
```bash
forge verify-contract \
  0xContractAddress \
  TractionCampaignFactory \
  --chain monad \
  --verifier etherscan
```

## Security Audit Checklist

- [ ] Test all contract functions
- [ ] Check reentrancy protection
- [ ] Verify access controls
- [ ] Test edge cases (overflow, underflow)
- [ ] Check event logging
- [ ] Security review by auditor (recommended for production)

## Production Deployment

For production deployment:

1. **Testnet Validation** ✅ (Do this first)
2. **Code Audit** - Get professional security review
3. **Formal Verification** - Consider formal methods
4. **Multi-sig Wallet** - Deploy from multi-sig for safety
5. **Gradual Rollout** - Start with low limits, increase over time
6. **Monitoring** - Set up alerts for contract events
7. **Upgrade Path** - Plan for future upgrades (proxy pattern)

## Useful Resources

- [Monad Docs](https://docs.monad.xyz)
- [Foundry Book](https://book.getfoundry.sh)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Solidity Security](https://docs.soliditylang.org/en/latest/security-considerations.html)

## Support

If you encounter issues:

1. Check Monad testnet faucet for funds
2. Verify RPC endpoint is responding
3. Review contract ABI for correct function signatures
4. Check block explorer for transaction details
5. Join [Monad Discord](https://discord.gg/monad) for support

---

**Contract Deployment Complete! 🚀**

Save your deployed contract address in:
```
NEXT_PUBLIC_CAMPAIGN_FACTORY_ADDRESS=0xYourDeployedAddress
```
