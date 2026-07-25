const { createPublicClient, http } = require('viem');
const { sepolia } = require('viem/chains'); // use viem chains or custom

const giwaSepolia = {
  id: 2026,
  name: 'GIWA Sepolia',
  network: 'giwa-sepolia',
  nativeCurrency: { name: 'GIWA', symbol: 'GIWA', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://sepolia-rpc.giwa.io'] },
    public: { http: ['https://sepolia-rpc.giwa.io'] },
  },
};

const client = createPublicClient({
  chain: giwaSepolia,
  transport: http()
});

const ABI = [
  {
    "inputs": [],
    "name": "nextProjectId",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType":"uint256","name":"projectId","type":"uint256"}],
    "name": "donate",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];

async function main() {
  try {
    const address = "0x992AaCb82211F129036Fdb71B9b1bC2f54c3119D";
    const balance = await client.getBalance({ address });
    console.log("Wallet Balance:", balance.toString());

    console.log("Simulating donate...");
    await client.simulateContract({
      account: address,
      address: '0xFDBdC6B0c3487cF6A64DDF56200dB9cEabC31Be8',
      abi: ABI,
      functionName: 'donate',
      args: [0],
      value: 1000000000000000n // 0.001 ETH
    });
    console.log("Simulation succeeded!");
  } catch(e) {
    console.error("Simulation failed:", e.message || e);
  }
}

main();
