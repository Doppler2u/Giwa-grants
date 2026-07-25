"use client";

import Link from "next/link";
import { useWeb3 } from "@/context/Web3Context";
import { RefreshCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { createPublicClient, http } from "viem";

export default function Navbar() {
  const { account, demoMode, setIsPersonaModalOpen, giwaSepolia } = useWeb3();
  const [ensName, setEnsName] = useState<string | null>(null);

  useEffect(() => {
    const fetchEnsName = async () => {
      if (!account) {
        setEnsName(null);
        return;
      }
      try {
        const publicClient = createPublicClient({
          chain: giwaSepolia,
          transport: http()
        });
        const name = await publicClient.getEnsName({
          address: account as `0x${string}`,
        });
        setEnsName(name);
      } catch (err) {
        setEnsName(null);
      }
    };
    fetchEnsName();
  }, [account, giwaSepolia]);

  const handleConnectClick = () => {
    if (account) return;
    setIsPersonaModalOpen(true);
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-6xl flex justify-between items-center glass-panel px-8 py-4 z-50 transition-all duration-300">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-2xl font-bold tracking-tight hover:opacity-80 transition-opacity">
          GiwaGrants
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/dashboard" className="text-gray-300 hover:text-white transition-colors">
            Dashboard
          </Link>
          {account && demoMode !== 'strict' && (
            <>
              <Link href="/my-projects" className="text-gray-300 hover:text-white transition-colors">
                My Projects
              </Link>
              <Link href="/my-donations" className="text-gray-300 hover:text-white transition-colors">
                My Donations
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-4 items-center">
        {demoMode !== 'unselected' && (
          <button 
            onClick={() => setIsPersonaModalOpen(true)}
            className={`flex items-center gap-2 text-xs px-4 py-2 rounded-full font-semibold border border-white/10 hover:border-white/30 transition-colors ${demoMode === 'verified' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}
            title="Click to switch persona"
          >
            <span>Demo: {demoMode === 'verified' ? 'Verified User' : 'Non-KYC Bot'}</span>
            <RefreshCcw size={12} className="text-white/50 hover:text-white transition-colors" />
          </button>
        )}
        <button onClick={handleConnectClick} className="btn-primary text-sm px-6 py-2">
          {account 
            ? ensName || `${account.slice(0, 6)}...${account.slice(-4)}`
            : "Connect Wallet"}
        </button>
      </div>
    </nav>
  );
}
