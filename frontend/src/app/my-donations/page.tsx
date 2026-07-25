"use client";

import { useState, useEffect } from "react";
import { createPublicClient, http, formatEther, parseAbiItem, Log } from "viem";
import GiwaGrantsArtifact from "@/abi/GiwaGrants.json";
import { useWeb3, MOCK_CONTRACT } from "@/context/Web3Context";
import Navbar from "@/components/Navbar";
import PersonaModal from "@/components/PersonaModal";
import Link from "next/link";
import CreatorBadge from "@/components/CreatorBadge";

interface Project {
  id: bigint;
  creator: string;
  title: string;
  description: string;
  totalFunding: bigint;
  uniqueDonors: bigint;
}

interface DonationRecord {
  projectId: number;
  projectTitle: string;
  amount: bigint;
  transactionHash: string;
}

export default function MyDonations() {
  const { account, giwaSepolia, demoMode } = useWeb3();
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDonations = async () => {
      if (!account) return;
      
      try {
        const publicClient = createPublicClient({
          chain: giwaSepolia,
          transport: http()
        });

        // 1. Fetch all projects to map projectId to Title
        const allProjects = await publicClient.readContract({
          address: MOCK_CONTRACT as `0x${string}`,
          abi: GiwaGrantsArtifact.abi,
          functionName: "getAllProjects",
        }) as Project[];

        const currentBlock = await publicClient.getBlockNumber();
        const fromBlock = currentBlock > 99000n ? currentBlock - 99000n : 0n;

        // 2. Fetch all DonationReceived logs for this specific user
        const logs = await publicClient.getLogs({
          address: MOCK_CONTRACT as `0x${string}`,
          event: parseAbiItem('event DonationReceived(uint256 indexed projectId, address indexed donor, uint256 amount)'),
          args: {
            donor: account as `0x${string}`
          },
          fromBlock,
          toBlock: 'latest'
        });

        // 3. Aggregate donations by projectId (in case they donated multiple times)
        // Or just list them chronologically. We'll list them chronologically.
        const records: DonationRecord[] = logs.map(log => {
          const projectId = Number(log.args.projectId);
          const project = allProjects[projectId];
          return {
            projectId,
            projectTitle: project ? project.title : "Unknown Project",
            amount: log.args.amount as bigint,
            transactionHash: log.transactionHash as string
          };
        }).reverse(); // Newest first

        setDonations(records);
      } catch (err) {
        console.error("Failed to fetch donations", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDonations();
  }, [account, giwaSepolia]);

  return (
    <main className="min-h-screen flex flex-col items-center pt-24 px-4 overflow-x-hidden">
      <Navbar />
      <PersonaModal />

      <div className="w-full max-w-4xl relative z-10 mb-8 mt-4">
        <p className="text-gray-400 text-lg">On-chain tracking of the DAO projects you are backing.</p>
      </div>

      <div className="w-full max-w-4xl relative z-10">
        {demoMode === 'strict' ? (
          <div className="w-full py-24 text-center glass-panel rounded-xl flex flex-col items-center justify-center border-red-500/20 bg-red-500/5">
            <span className="text-4xl mb-4">⛔</span>
            <h3 className="text-2xl font-bold mb-2 text-red-400">Access Denied: Unverified Wallet</h3>
            <p className="text-gray-400 max-w-md mx-auto">Your wallet is not verified by UPBIT KOREA. You cannot track donations on GiwaGrants.</p>
          </div>
        ) : !account ? (
          <div className="glass-panel p-12 text-center flex flex-col items-center justify-center">
            <h2 className="text-2xl font-bold mb-4">Wallet Not Connected</h2>
            <p className="text-gray-400">Please connect your wallet to view your donations.</p>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-panel p-12 text-center flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/10">
              <span className="text-3xl">🌱</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">No Donations Yet</h2>
            <p className="text-gray-400 mb-6">You haven't supported any DAO projects on GiwaGrants yet.</p>
            <Link href="/dashboard" className="btn-primary px-8 py-3 rounded-lg font-bold">
              Explore Projects
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation, index) => (
              <div 
                key={donation.transactionHash + index} 
                className="glass-panel p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-cyan-500/30 transition-colors animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="bg-cyan-900/40 text-cyan-400 text-xs px-2 py-1 rounded border border-cyan-500/20">Donation Receipt</span>
                    <span className="text-gray-500 text-xs font-mono">ID: {donation.projectId}</span>
                  </div>
                  <h3 className="text-xl font-bold">{donation.projectTitle}</h3>
                  <a 
                    href={`https://sepolia-explorer.giwa.io/tx/${donation.transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors mt-2 block"
                  >
                    View on Giwa Explorer ↗
                  </a>
                </div>
                
                <div className="bg-white/5 border border-white/10 p-4 rounded-lg flex flex-col items-end min-w-[150px]">
                  <span className="text-xs text-gray-400 mb-1">Amount Supported</span>
                  <span className="text-2xl font-bold text-cyan-400">{formatEther(donation.amount)} ETH</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
