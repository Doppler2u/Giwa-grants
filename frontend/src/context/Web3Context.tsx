"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createWalletClient, custom, publicActions } from "viem";
import { defineChain } from "viem";
import { toast } from "react-hot-toast";

const giwaSepolia = defineChain({
  id: 91342,
  name: "Giwa Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://sepolia-rpc.giwa.io"] },
  },
  blockExplorers: {
    default: { name: "Giwa Explorer", url: "https://sepolia-explorer.giwa.io" },
  },
});

export const MOCK_CONTRACT = "0xbc4416045043911c1A671BD162Ef7bafCC74998D";
export const STRICT_CONTRACT = "0x8039BE726FAb889eedEb46F0f0BDfd03eFf53aB6";

type DemoMode = 'unselected' | 'verified' | 'strict';

interface Web3ContextType {
  account: string | null;
  demoMode: DemoMode;
  activeContract: string;
  isPersonaModalOpen: boolean;
  setIsPersonaModalOpen: (open: boolean) => void;
  executeWalletConnection: (mode: 'verified' | 'strict') => Promise<void>;
  giwaSepolia: typeof giwaSepolia;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState<DemoMode>('unselected');
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);

  const activeContract = demoMode === 'verified' ? MOCK_CONTRACT : STRICT_CONTRACT;

  // Optional: Auto-reconnect logic could go here if needed, but we keep it manual for demo

  const executeWalletConnection = async (mode: 'verified' | 'strict') => {
    setDemoMode(mode);
    setIsPersonaModalOpen(false);

    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const client = createWalletClient({
          chain: giwaSepolia,
          transport: custom((window as any).ethereum),
        }).extend(publicActions);

        const currentChainId = await client.getChainId();
        if (currentChainId !== giwaSepolia.id) {
          try {
            await (window as any).ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: `0x${giwaSepolia.id.toString(16)}` }],
            });
          } catch (switchError: any) {
            if (switchError.code === 4902) {
              await (window as any).ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [
                  {
                    chainId: `0x${giwaSepolia.id.toString(16)}`,
                    chainName: giwaSepolia.name,
                    rpcUrls: giwaSepolia.rpcUrls.default.http,
                    nativeCurrency: giwaSepolia.nativeCurrency,
                    blockExplorerUrls: [giwaSepolia.blockExplorers.default.url],
                  },
                ],
              });
            } else {
              throw switchError;
            }
          }
        }

        const [address] = await client.requestAddresses();
        setAccount(address);
        toast.success("Wallet connected!");
      } catch (err) {
        console.error("Wallet connection failed", err);
        toast.error("Failed to connect or switch network.");
        setDemoMode('unselected');
      }
    } else {
      toast.error("Please install a Web3 wallet (e.g. MetaMask)");
    }
  };

  return (
    <Web3Context.Provider
      value={{
        account,
        demoMode,
        activeContract,
        isPersonaModalOpen,
        setIsPersonaModalOpen,
        executeWalletConnection,
        giwaSepolia
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) throw new Error("useWeb3 must be used within a Web3Provider");
  return context;
}
