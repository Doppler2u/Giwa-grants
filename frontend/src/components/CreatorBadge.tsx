"use client";

import { useState, useEffect } from "react";
import { createPublicClient, http } from "viem";
import { useWeb3 } from "@/context/Web3Context";

interface CreatorBadgeProps {
  address: string;
}

export default function CreatorBadge({ address }: CreatorBadgeProps) {
  const { giwaSepolia } = useWeb3();
  const [ensName, setEnsName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEnsName = async () => {
      if (!address) return;
      setIsLoading(true);
      try {
        const publicClient = createPublicClient({
          chain: giwaSepolia,
          transport: http()
        });
        
        // ENS is universally supported by viem on any chain if configured, 
        // but testnets might require a specific universal resolver address.
        // We will attempt standard resolution. If it fails or returns null, we fallback.
        const name = await publicClient.getEnsName({
          address: address as `0x${string}`,
        });
        
        setEnsName(name);
      } catch (err) {
        // Silently fallback if ENS resolution fails or is unsupported on this chain
        setEnsName(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEnsName();
  }, [address, giwaSepolia]);

  const displayAddress = address 
    ? `${address.slice(0, 6)}...${address.slice(-4)}` 
    : "Unknown";

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-gray-500">Deployed by:</span>
      {isLoading ? (
        <span className="text-gray-400 animate-pulse bg-white/5 px-2 py-0.5 rounded">Resolving...</span>
      ) : ensName ? (
        <span className="text-cyan-400 font-bold bg-cyan-900/30 px-2 py-0.5 rounded border border-cyan-500/30">
          {ensName}
        </span>
      ) : (
        <span className="text-gray-400 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10">
          {displayAddress}
        </span>
      )}
    </div>
  );
}
