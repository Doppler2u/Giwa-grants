import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
    const provider = new ethers.JsonRpcProvider("https://sepolia-rpc.giwa.io");
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    console.log("Seeding mock contract with account:", wallet.address);

    const MOCK_CONTRACT = "0xbc4416045043911c1A671BD162Ef7bafCC74998D";
    const grantsPath = path.resolve(__dirname, "../artifacts/contracts/GiwaGrants.sol/GiwaGrants.json");
    const grantsArtifact = JSON.parse(fs.readFileSync(grantsPath, 'utf8'));
    
    const mockGrants = new ethers.Contract(MOCK_CONTRACT, grantsArtifact.abi, wallet);

    const projects = [
        { title: "Zero-Knowledge Network", desc: "Building the next generation of privacy-preserving Web3 infrastructure using advanced cryptography. [Allocation: 30%]" },
        { title: "DeFi Liquidity Hub", desc: "A decentralized protocol for unified cross-chain liquidity and trustless asset swaps. [Allocation: 40%]" },
        { title: "OpenScience DAO", desc: "Funding breakthrough scientific research through decentralized community governance. [Allocation: 50%]" },
        { title: "ReFi Carbon Tracker", desc: "A regenerative finance platform tracking on-chain carbon credits and eco-city initiatives. [Allocation: 45%]" },
        { title: "SocialFi Connect", desc: "Decentralized social network where users own their data and monetize their graph. [Allocation: 25%]" },
        { title: "Cyberpunk MetaGame", desc: "A breathtaking VR gaming metaverse governed entirely by its players. [Allocation: 60%]" },
        { title: "AI Compute Nodes", desc: "A decentralized marketplace for artificial intelligence training and GPU compute renting. [Allocation: 35%]" },
        { title: "DID Shield", desc: "A zero-knowledge decentralized identity protocol for secure biometrics. [Allocation: 20%]" },
        { title: "RWA Tokenizer", desc: "Bringing real world assets like real estate and gold on-chain for fractional ownership. [Allocation: 55%]" },
        { title: "Yield Aggregator V3", desc: "Smart contracts that automatically route liquidity to the highest-yielding DeFi protocols. [Allocation: 15%]" },
        { title: "IPFS Cloud Storage", desc: "Decentralized data storage network offering high redundancy and censorship resistance. [Allocation: 40%]" },
        { title: "NFT VIP Ticketing", desc: "Event ticketing infrastructure to prevent scalping and ensure verifiable attendance. [Allocation: 30%]" },
        { title: "Cosmic Bridge Protocol", desc: "A secure cross-chain bridge enabling seamless asset transfers between L1 and L2 networks. [Allocation: 50%]" }
    ];

    for (let i = 0; i < projects.length; i++) {
        console.log(`Creating Project ${i} (${projects[i].title})...`);
        const tx = await mockGrants.createProject(projects[i].title, projects[i].desc);
        await tx.wait();
        console.log(`Project ${i} created!`);
    }

    console.log(`Seed complete! nextProjectId should be ${projects.length}.`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
