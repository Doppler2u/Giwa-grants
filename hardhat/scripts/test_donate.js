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
    console.log("Testing donation with account:", wallet.address);

    const MOCK_CONTRACT = "0xFDBdC6B0c3487cF6A64DDF56200dB9cEabC31Be8";
    const grantsPath = path.resolve(__dirname, "../artifacts/contracts/GiwaGrants.sol/GiwaGrants.json");
    const grantsArtifact = JSON.parse(fs.readFileSync(grantsPath, 'utf8'));
    
    const mockGrants = new ethers.Contract(MOCK_CONTRACT, grantsArtifact.abi, wallet);

    try {
        console.log("Attempting to donate 0.01 ETH to Project 0...");
        const tx = await mockGrants.donate(0, { value: ethers.parseEther("0.01") });
        console.log("Tx sent:", tx.hash);
        await tx.wait();
        console.log("Donation successful!");
    } catch (e) {
        console.error("Donation failed:", e);
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
