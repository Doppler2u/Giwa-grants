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
    console.log("Deploying mock contracts with account:", wallet.address);

    // 1. Deploy MockVerifier
    const mockVerifierPath = path.resolve(__dirname, "../artifacts/contracts/MockVerifier.sol/MockVerifier.json");
    if (!fs.existsSync(mockVerifierPath)) throw new Error("MockVerifier artifact not found. Please compile.");
    const mockVerifierArtifact = JSON.parse(fs.readFileSync(mockVerifierPath, 'utf8'));
    
    const mockVerifierFactory = new ethers.ContractFactory(mockVerifierArtifact.abi, mockVerifierArtifact.bytecode, wallet);
    console.log("Deploying MockVerifier...");
    const mockVerifier = await mockVerifierFactory.deploy();
    await mockVerifier.waitForDeployment();
    const mockVerifierAddress = await mockVerifier.getAddress();
    console.log("MockVerifier deployed to:", mockVerifierAddress);

    // 2. Deploy GiwaGrants with MockVerifier
    const grantsPath = path.resolve(__dirname, "../artifacts/contracts/GiwaGrants.sol/GiwaGrants.json");
    const grantsArtifact = JSON.parse(fs.readFileSync(grantsPath, 'utf8'));
    
    const grantsFactory = new ethers.ContractFactory(grantsArtifact.abi, grantsArtifact.bytecode, wallet);
    const ATTESTER_ID = "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034"; // Fake/Real doesn't matter for mock
    
    console.log("Deploying Mock GiwaGrants...");
    const mockGrants = await grantsFactory.deploy(mockVerifierAddress, ATTESTER_ID);
    await mockGrants.waitForDeployment();
    const mockGrantsAddress = await mockGrants.getAddress();
    console.log("Mock GiwaGrants deployed to:", mockGrantsAddress);

    // Write to a local file for frontend to consume if needed
    fs.writeFileSync(path.resolve(__dirname, "../mock_address.txt"), mockGrantsAddress);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
