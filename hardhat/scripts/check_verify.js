import { ethers } from 'ethers';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
  const provider = new ethers.JsonRpcProvider("https://sepolia-rpc.giwa.io");
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  
  const VERIFIER_ADDRESS = "0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9";
  const ATTESTER_ID = "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034";
  
  const abi = ["function isVerified(address, bytes32) view returns (bool)"];
  const verifier = new ethers.Contract(VERIFIER_ADDRESS, abi, provider);
  
  const isVerified = await verifier.isVerified(wallet.address, ATTESTER_ID);
  console.log(`Wallet ${wallet.address} verified? ${isVerified}`);
}
main().catch(console.error);
