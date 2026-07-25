# GiwaGrants: Sybil-Resistant Quadratic Funding on GIWA

## Overview
GiwaGrants is a revolutionary Sybil-resistant Quadratic Funding platform built natively on the GIWA network. It solves the biggest problem in decentralized public goods funding—Sybil attacks—by leveraging GIWA's native `OnchainVerifiable` contract. 

With GiwaGrants, only verified unique humans (via Upbit KYC) can create projects or donate to the matching pool. This ensures that quadratic funding distributions are mathematically sound and fundamentally resistant to bot manipulation.

## The Problem
Quadratic funding optimizes capital allocation by heavily weighting the *number* of unique contributors over the *amount* contributed. However, in standard Web3 ecosystems, it is trivial for an attacker to generate 1,000 wallets to artificially inflate their project's matching score (a Sybil attack).

## The Solution
By building on the GIWA chain and utilizing the `0xd5077b...` `OnchainVerifiable` interface with the UPBIT KOREA Attester ID, GiwaGrants guarantees that every `msg.sender` interacting with the donation logic is a unique, verified individual. 

- **Sybil Resistance:** Impossible to spoof donors.
- **Fair Matching:** Capital is distributed according to genuine community consensus.
- **Instant Finality:** Powered by GIWA's 1-second block times.

## Architecture
- **Smart Contracts:** We have deployed a dual-contract architecture on GIWA Sepolia to facilitate both strict Sybil-resistance and accessible UX demonstration:
  - **Strict Production Contract (`0x8039BE726FAb889eedEb46F0f0BDfd03eFf53aB6`):** The real protocol that natively enforces the Upbit KYC Verifier.
  - **Mock Demo Contract (`0xbc4416045043911c1A671BD162Ef7bafCC74998D`):** A replica for live presentations that bypasses the strict KYC check so standard testnet wallets can interact.
- **Frontend:** Next.js + Tailwind + GSAP + Viem for an ultra-premium, dynamic user experience.
- **Network:** GIWA Sepolia Testnet (`Chain ID: 91342`).

## Smart Contract Integration
The core logic resides in `GiwaGrants.sol`, ensuring that functions like `donate` and `createProject` strictly revert if `!verifier.isVerified(msg.sender, attesterId)`.

```solidity
modifier onlyVerified() {
    if (!verifier.isVerified(msg.sender, attesterId)) {
        revert NotVerified(msg.sender);
    }
    _;
}
```

## How to Run Locally
1. Clone the repository
2. Navigate to `frontend` and run `npm install`
3. Run `npm run dev` to start the Next.js server
4. Open `http://localhost:3000`

## Team
Built for the GASOK Builder Program.

## License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
