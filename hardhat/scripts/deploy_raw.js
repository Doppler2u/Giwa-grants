import fs from 'fs';
import { ethers } from 'ethers';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
  const VERIFIER_ADDRESS = "0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9";
  const ATTESTER_ID = "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034";

  console.log("Deploying GiwaGrants...");

  const provider = new ethers.JsonRpcProvider("https://sepolia-rpc.giwa.io");
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  const artifactPath = path.resolve(__dirname, '../artifacts/contracts/GiwaGrants.sol/GiwaGrants.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  const contract = await factory.deploy(VERIFIER_ADDRESS, ATTESTER_ID);

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`GiwaGrants deployed to: ${address}`);
}

main().catch(console.error);
