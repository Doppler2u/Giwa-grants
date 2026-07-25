"use client";

import { useState, useEffect } from "react";
import { createPublicClient, http, formatEther } from "viem";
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
  isActive: boolean;
}

export default function MyProjects() {
  const { account, giwaSepolia, demoMode } = useWeb3();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoadingProjects(true);
      if (!account) {
        setProjects([]);
        setIsLoadingProjects(false);
        return;
      }
      
      try {
        const publicClient = createPublicClient({
          chain: giwaSepolia,
          transport: http()
        });
        const data = await publicClient.readContract({
          address: MOCK_CONTRACT as `0x${string}`,
          abi: GiwaGrantsArtifact.abi,
          functionName: "getAllProjects",
        }) as Project[];
        
        const myProjects = data.filter(
          p => p.creator.toLowerCase() === account.toLowerCase()
        );
        
        setProjects(myProjects);
      } catch (err) {
        console.error("Failed to fetch projects", err);
      } finally {
        setIsLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [account, giwaSepolia]);

  return (
    <main className="min-h-screen flex flex-col items-center pt-24 px-4 overflow-x-hidden">
      <Navbar />
      <PersonaModal />

      <div className="w-full max-w-6xl relative z-10 mb-8 mt-4">
        <p className="text-gray-400 text-lg">Manage the DAOs you've launched on Giwa Sepolia.</p>
      </div>

      <div className="w-full max-w-6xl relative z-10 flex-grow">
        {demoMode === 'strict' ? (
          <div className="w-full py-24 text-center glass-panel rounded-xl flex flex-col items-center justify-center border-red-500/20 bg-red-500/5">
            <span className="text-4xl mb-4">⛔</span>
            <h3 className="text-2xl font-bold mb-2 text-red-400">Access Denied: Unverified Wallet</h3>
            <p className="text-gray-400 max-w-md mx-auto">Your wallet is not verified by UPBIT KOREA. You cannot launch DAOs on GiwaGrants.</p>
          </div>
        ) : !account ? (
          <div className="w-full py-24 text-center glass-panel rounded-xl">
            <h3 className="text-2xl font-bold mb-2">Wallet Not Connected</h3>
            <p className="text-gray-400">Please connect your wallet to view your deployed projects.</p>
          </div>
        ) : isLoadingProjects ? (
          <div className="w-full py-24 flex flex-col items-center justify-center text-cyan-500">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 font-mono text-sm animate-pulse">FETCHING YOUR DAOS...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="w-full py-24 text-center glass-panel rounded-xl flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl">📭</span>
            </div>
            <h3 className="text-2xl font-bold mb-2">No Projects Found</h3>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">You haven't launched any DAOs on the Giwa Testnet using this wallet yet.</p>
            <Link href="/dashboard" className="btn-primary px-8 py-3 rounded-full font-bold">
              Go to Dashboard to Launch
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => {
              if (!project.isActive) return null;
              
              // We don't have deterministic indices here since it's a filtered list,
              // so we will just use the fallback style for user projects, or derive it from the ID.
              const isSeeded = Number(project.id) < 13;
              const images = [
                "/zk.png", 
                "/defi.png", 
                "/desci.png",
                "/p3_refi.jpg",
                "/p4_socialfi.jpg",
                "/p5_gamefi.jpg",
                "/p6_ai.jpg",
                "/p7_did.jpg",
                "/p8_rwa.jpg",
                "/p9_yield.jpg",
                "/p10_storage.jpg",
                "/p11_nft.jpg",
                "/p12_bridge.jpg"
              ];
              const hasImage = isSeeded;

              return (
                <div key={index} className="glass-panel p-6 flex flex-col gap-4 hero-text transition-transform duration-300">
                  <div className={`h-48 rounded-xl overflow-hidden relative ${!hasImage ? 'bg-gradient-to-br from-cyan-900/40 to-blue-900/40 border border-white/10 flex items-center justify-center' : 'bg-white/5'}`}>
                    {hasImage ? (
                      <img src={images[Number(project.id)]} alt={project.title} className="object-cover w-full h-full hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="text-center p-4">
                        <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-3 flex items-center justify-center backdrop-blur-md">
                          <span className="text-2xl">🚀</span>
                        </div>
                        <span className="text-sm font-mono text-cyan-400">ON-CHAIN DAO</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <CreatorBadge address={project.creator} />
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold">{project.title}</h3>
                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/20">Active</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mb-4 flex-grow">
                    {project.description.replace(/\[Allocation: \d+%\]/, "").trim()}
                  </p>
                  
                  <div className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 rounded-lg p-3 mb-4 border border-cyan-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🪂</span>
                      <span className="text-xs text-cyan-200 font-medium">Donor Airdrop Allocation</span>
                    </div>
                    <span className="text-lg font-bold text-white">
                      {project.description.match(/\[Allocation: (\d+)%\]/) ? `${project.description.match(/\[Allocation: (\d+)%\]/)![1]}%` : <span className="text-sm text-gray-400">TBD</span>}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-col gap-4">
                    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500 uppercase tracking-wider">Total Raised</span>
                        <span className="text-sm font-mono text-cyan-500 font-bold">{formatEther(project.totalFunding)} ETH</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500 uppercase tracking-wider">Supporters</span>
                        <span className="text-sm font-bold">{project.uniqueDonors.toString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
