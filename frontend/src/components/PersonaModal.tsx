"use client";

import { useWeb3 } from "@/context/Web3Context";
import { Bot, CheckCircle2 } from "lucide-react";

export default function PersonaModal() {
  const { isPersonaModalOpen, setIsPersonaModalOpen, executeWalletConnection } = useWeb3();

  if (!isPersonaModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-panel p-8 max-w-2xl w-full relative animate-in fade-in zoom-in duration-300">
        <button 
          onClick={() => setIsPersonaModalOpen(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>
        
        <h2 className="text-3xl font-bold mb-2">Select Your Persona</h2>
        <p className="text-gray-400 mb-8">
          To demonstrate GiwaGrant's Sybil-resistance without requiring you to go through UPBIT KOREA KYC right now, choose how you want to connect:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Verified User */}
          <button 
            onClick={() => executeWalletConnection('verified')}
            className="flex flex-col items-start p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-cyan-600/20 hover:border-cyan-500/50 transition-all text-left"
          >
            <div className="mb-4 text-green-400"><CheckCircle2 size={40} /></div>
            <h4 className="text-xl font-bold text-white mb-2">Verified User</h4>
            <p className="text-sm text-gray-400">Simulate a wallet that has successfully passed UPBIT KOREA KYC. You will be able to create projects and donate.</p>
          </button>

          {/* Option B: Sybil Attacker */}
          <button 
            onClick={() => executeWalletConnection('strict')}
            className="flex flex-col items-start p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-red-600/20 hover:border-red-500/50 transition-all text-left"
          >
            <div className="mb-4 text-red-400"><Bot size={40} /></div>
            <h4 className="text-xl font-bold text-white mb-2">Non-KYC Bot</h4>
            <p className="text-sm text-gray-400">Connect a standard wallet. The GIWA blockchain will natively REJECT your transactions to demonstrate Sybil-resistance.</p>
          </button>
        </div>
      </div>
    </div>
  );
}
