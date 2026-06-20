# Deployment Guide - Monad Hackathon

## GitHub Setup & Push

### Step 1: Fork the Monad Blitz Repo (Optional)
If you want to submit directly to Monad Blitz:
1. Go to https://github.com/monad-developers/monad-blitz-mumbai
2. Click "Fork" in the top-right
3. Clone your fork: `git clone git@github.com:YOUR_USERNAME/monad-blitz-mumbai.git`

### Step 2: Push Traction Code to Your Repository

```bash
# If you have your own traction repo on GitHub
git remote remove origin
git remote add origin git@github.com:YOUR_USERNAME/traction.git

# Or if using the forked Monad repo
git remote remove origin  
git remote add origin git@github.com:YOUR_USERNAME/monad-blitz-mumbai.git

# Push the code
git push -u origin codex/vibiz-flow

# Or push to main if that's the default branch
git push -u origin codex/vibiz-flow:main
```

### Step 3: Verify SSH Keys are Loaded

```bash
# Check loaded keys
ssh-add -l

# If not loaded, add your key
ssh-add ~/.ssh/id_rsa_hznprince

# Test SSH connection
ssh -T git@github.com
```

## Vercel Deployment

### Step 1: Install Vercel CLI

```bash
npm i -g vercel
```

### Step 2: Connect to Vercel

```bash
# Login to Vercel
vercel login

# Or use GitHub auth
vercel auth
```

### Step 3: Deploy the Project

```bash
# From the project root
vercel deploy

# Or for production
vercel --prod
```

### Step 4: Configure Environment Variables in Vercel

In Vercel Dashboard > Settings > Environment Variables, add:

```
IMAGE_GENERATION_PROVIDER=cloudflare
CF_ACCOUNT_ID=your_account_id
CLOUDFLARE_AI_API_TOKEN=your_token
CF_TEXT_MODEL=@cf/meta/llama-3.1-8b-instruct-fast
TEXT_INTELLIGENCE_PROVIDER=cloudflare
NEXT_PUBLIC_MONAD_CHAIN_ID=10143
NEXT_PUBLIC_MONAD_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id
X_CLIENT_ID=your_x_client_id
X_CLIENT_SECRET=your_x_client_secret
X_REDIRECT_URI=https://your-vercel-url.vercel.app/api/connectors/x/callback
```

### Step 5: Add Domain (Optional)

In Vercel Dashboard > Domains:
1. Add your custom domain
2. Update DNS settings as instructed
3. SSL certificate auto-issued

## GitHub Actions CI/CD (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main, develop]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm ci
      - run: npm run typecheck
      - run: npm run test
      
      - name: Deploy to Vercel
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
        run: vercel --prod --token=$VERCEL_TOKEN
```

## Monad Hackathon Submission

### Submission Checklist

- [ ] Code pushed to GitHub (public repository)
- [ ] Live demo URL accessible
- [ ] README.md with clear project description
- [ ] Environment variables documented (.env.example)
- [ ] All tests passing (`npm run test`)
- [ ] No TypeScript errors (`npm run typecheck`)
- [ ] Monad integration evident (wallet connection, testnet config)
- [ ] Working demo video (optional but recommended)
- [ ] License file included (MIT)

### Monad Blitz Submission

1. Visit: https://github.com/monad-developers/monad-blitz-mumbai
2. Add your project to `submissions/` directory
3. Create PR with:
   - Project name
   - Live demo URL
   - GitHub repo link
   - Short description (50-100 words)
   - Team members

### What Judges Look For

✅ **Innovation**: AI + Blockchain combination
✅ **User Experience**: Vibiz.ai-style polished UI
✅ **Real Implementation**: Actually works with real data
✅ **Monad Integration**: Uses testnet, blockchain-ready
✅ **Code Quality**: TypeScript, tests, clean architecture
✅ **Documentation**: Clear README and code comments
✅ **Completeness**: Working MVP, not just prototype

## Troubleshooting

### SSH Key Issues

```bash
# Check key permissions
ls -la ~/.ssh/id_rsa_hznprince

# Fix if needed (should be 600)
chmod 600 ~/.ssh/id_rsa_hznprince

# Test connection with verbose output
ssh -vT git@github.com
```

### Vercel Deployment Issues

```bash
# Check build logs
vercel logs

# Rebuild and redeploy
vercel --prod --force

# Clear cache
vercel env pull
vercel env list
```

### Environment Variable Issues

```bash
# Check which env vars are set locally
cat .env.local

# Verify Vercel has them
vercel env list

# Re-sync from Vercel
vercel env pull
```

## Production Checklist

- [ ] Set `IMAGE_GENERATION_PROVIDER=cloudflare` for live Flux-1 images
- [ ] Configure real Cloudflare Workers AI tokens
- [ ] Set up Privy production app ID
- [ ] Configure X/Twitter OAuth for production redirect URI
- [ ] Enable Monad smart contracts for performance tracking
- [ ] Set up monitoring (Sentry for errors)
- [ ] Configure analytics (PostHog integration ready)
- [ ] Set up automated backups for user data
- [ ] Enable rate limiting on API endpoints
- [ ] Configure CORS for your domain

## Getting Help

- Monad Docs: https://docs.monad.xyz
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Privy Docs: https://docs.privy.io

---

**Good luck with your Monad Blitz submission! 🚀**
