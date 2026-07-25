"use client";

import { useState, useEffect } from "react";
import { createWalletClient, custom, publicActions, parseEther, createPublicClient, http, formatEther } from "viem";
import GiwaGrantsArtifact from "@/abi/GiwaGrants.json";
import { toast } from 'react-hot-toast';
import { useWeb3, MOCK_CONTRACT } from "@/context/Web3Context";
import Navbar from "@/components/Navbar";
import PersonaModal from "@/components/PersonaModal";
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

export default function Dashboard() {
  const { account, activeContract, demoMode, giwaSepolia } = useWeb3();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [allocation, setAllocation] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [donationAmount, setDonationAmount] = useState("0.0001");

  const fetchProjects = async () => {
    setIsLoadingProjects(true);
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

      setProjects(data);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [activeContract]);

  const handleOpenCreateModal = () => {
    if (!account) {
      toast.error("Please connect your wallet first!");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (demoMode === 'strict') {
      toast.error(`GIWA BLOCKCHAIN REJECTION: Your wallet is NOT verified by UPBIT KOREA. You cannot create a project!`, { duration: 6000 });
      return;
    }
    setIsModalOpen(true);
  };

  const handleCreateProject = async () => {
    if (!account) return toast.error("Please connect your wallet first!");
    if (!title || !description) return toast.error("Please fill in all fields");

    setIsSubmitting(true);
    try {
      const client = createWalletClient({
        chain: giwaSepolia,
        transport: custom((window as any).ethereum),
      }).extend(publicActions);

      const { request } = await client.simulateContract({
        account: account as `0x${string}`,
        address: activeContract as `0x${string}`,
        abi: GiwaGrantsArtifact.abi,
        functionName: "createProject",
        args: [title, `${description} [Allocation: ${allocation}%]`],
      });

      const hash = await client.writeContract(request);
      toast.success(`Transaction sent! Waiting for confirmation...`);
      setIsModalOpen(false);
      setTitle("");
      setDescription("");

      const publicClient = createPublicClient({
        chain: giwaSepolia,
        transport: http()
      });
      await publicClient.waitForTransactionReceipt({ hash });
      toast.success(`Project deployed successfully!`);
      await fetchProjects();
    } catch (err: any) {
      const errorMessage = err.message || "";
      if (errorMessage.toLowerCase().includes("insufficient funds") || errorMessage.includes("OutOfFunds")) {
        toast.error("Transaction Failed: Your wallet does not have enough GIWA Sepolia ETH to cover the gas fees.", { duration: 6000 });
      } else if (errorMessage.includes("NotVerified") || (demoMode === 'strict' && (errorMessage.includes("Internal JSON-RPC error") || errorMessage.includes("reverted")))) {
        toast.error(`GIWA BLOCKCHAIN REJECTION: Your wallet is NOT verified by UPBIT KOREA. This demonstrates our Sybil-resistance architecture blocking an invalid transaction!`, { duration: 6000 });
      } else {
        toast.error(`Transaction failed: ${err.shortMessage || errorMessage}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDonate = async () => {
    if (!account) {
      toast.error("Please connect your wallet first!");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (selectedProjectId === null) return;
    if (!donationAmount || isNaN(Number(donationAmount)) || Number(donationAmount) <= 0) {
      return toast.error("Please enter a valid donation amount");
    }
    
    setIsSubmitting(true);
    try {
      const client = createWalletClient({
        chain: giwaSepolia,
        transport: custom((window as any).ethereum),
      }).extend(publicActions);

      const { request } = await client.simulateContract({
        account: account as `0x${string}`,
        address: activeContract as `0x${string}`,
        abi: GiwaGrantsArtifact.abi,
        functionName: "donate",
        args: [selectedProjectId],
        value: parseEther(donationAmount),
      });

      const hash = await client.writeContract(request);
      toast.success(`Donation sent! Waiting for confirmation...`);
      setIsDonateModalOpen(false);
      
      const publicClient = createPublicClient({
        chain: giwaSepolia,
        transport: http()
      });
      await publicClient.waitForTransactionReceipt({ hash });
      toast.success(`Donation confirmed!`);
      await fetchProjects();
    } catch (err: any) {
      const errorMessage = err.message || "";
      if (errorMessage.toLowerCase().includes("insufficient funds") || errorMessage.includes("OutOfFunds")) {
        toast.error("Transaction Failed: Your wallet does not have enough GIWA Sepolia ETH to cover the donation and gas fees.", { duration: 6000 });
      } else if (errorMessage.includes("NotVerified") || (demoMode === 'strict' && (errorMessage.includes("Internal JSON-RPC error") || errorMessage.includes("reverted")))) {
        toast.error(`GIWA BLOCKCHAIN REJECTION: Your wallet is NOT verified by UPBIT KOREA. This demonstrates our Sybil-resistance architecture blocking an invalid transaction!`, { duration: 6000 });
      } else {
        toast.error(`Donation failed: ${err.shortMessage || errorMessage}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center pt-24 px-4 overflow-x-hidden">
      <Navbar />
      <PersonaModal />

      <div className="w-full max-w-6xl mt-12 py-12">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-bold gradient-text">Interactive dApp Dashboard</h2>
            <p className="text-gray-400 mt-2">Test the live Sybil-resistant contract.</p>
          </div>
          <button 
            onClick={handleOpenCreateModal}
            className="px-6 py-3 rounded-full font-semibold border border-white/20 hover:bg-white/5 transition-colors hidden sm:block"
          >
            Launch Project
          </button>
        </div>
        
        {isLoadingProjects ? (
          <div className="w-full py-24 flex flex-col items-center justify-center text-cyan-500">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 font-mono text-sm animate-pulse">SYNCING WITH GIWA SEPOLIA...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => {
              if (!project.isActive) return null;
              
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

              return (
                <div key={project.id.toString()} className="glass-panel p-6 flex flex-col hover:border-cyan-500/30 transition-colors animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="aspect-video bg-black/40 rounded-lg mb-4 overflow-hidden border border-white/5 relative group">
                    {images[index] ? (
                      <img src={images[index]} alt={project.title} className="object-cover w-full h-full hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="text-center p-4">
                        <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-3 flex items-center justify-center backdrop-blur-md">
                          <span className="text-2xl">🚀</span>
                        </div>
                        <span className="text-sm font-mono text-cyan-400">ON-CHAIN DAO</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <CreatorBadge address={project.creator} />
                    <h3 className="text-xl font-bold mt-2">{project.title}</h3>
                  </div>
                  <p className="text-sm text-gray-400 mb-2 flex-grow">
                    {project.description.replace(/\[Allocation: \d+%\]/, "").trim()}
                  </p>
                  
                  <div className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 rounded-lg p-3 mb-3 border border-cyan-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🪂</span>
                      <span className="text-xs text-cyan-200 font-medium">Donor Airdrop Allocation</span>
                    </div>
                    <span className="text-lg font-bold text-white">
                      {project.description.match(/\[Allocation: (\d+)%\]/) ? `${project.description.match(/\[Allocation: (\d+)%\]/)![1]}%` : <span className="text-sm text-gray-400">TBD</span>}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-mono text-cyan-500">{formatEther(project.totalFunding)} ETH Raised</span>
                      <span className="text-xs bg-white/10 px-3 py-1 rounded-full">{project.uniqueDonors.toString()} Donors</span>
                    </div>
                    <button 
                      onClick={() => {
                        if (demoMode === 'strict') {
                          toast.error(`GIWA BLOCKCHAIN REJECTION: Your wallet is NOT verified by UPBIT KOREA. You cannot donate to projects!`, { duration: 6000 });
                          return;
                        }
                        setSelectedProjectId(Number(project.id));
                        setIsDonateModalOpen(true);
                      }} 
                      className="w-full py-2 rounded-lg font-semibold bg-white/10 hover:bg-cyan-600 transition-colors border border-white/10"
                    >
                      Donate to Project
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-panel p-8 max-w-md w-full relative animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            
            <h2 className="text-2xl font-bold mb-6">Launch a Project</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Project Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-500"
                  placeholder="e.g., OpenScience DAO"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-500 min-h-[100px]"
                  placeholder="Describe your vision..."
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-400">Donor Token Allocation</label>
                  <span className="text-cyan-400 font-bold">{allocation}%</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value={allocation}
                  onChange={(e) => setAllocation(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-xs text-gray-500 mt-1">Percentage of future token supply reserved for your early donors.</p>
              </div>

              <button 
                onClick={handleCreateProject}
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg font-bold btn-primary mt-4 disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  "Deploy to Giwa Sepolia"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDonateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-panel p-8 max-w-md w-full relative animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setIsDonateModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            
            <h2 className="text-2xl font-bold mb-6">Support this Project</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Donation Amount (ETH)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-500"
                    placeholder="e.g., 0.05"
                    step="0.001"
                  />
                  <div className="absolute right-3 top-2 text-sm text-gray-500">ETH</div>
                </div>
              </div>

              {(() => {
                const selectedProject = projects.find(p => Number(p.id) === selectedProjectId);
                const match = selectedProject?.description.match(/\[Allocation: (\d+)%\]/);
                
                return Number(donationAmount) > 0 ? (
                  <div className="bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-3">
                    <span className="text-xs text-cyan-400 font-medium block mb-1">Airdrop Eligibility:</span>
                    <span className="text-sm text-gray-300">
                      Your donation secures a proportional share of the <strong>{match ? `${match[1]}%` : "TBD"}</strong> total token supply reserved for early donors.
                    </span>
                  </div>
                ) : null;
              })()}
              
              <button 
                onClick={handleDonate}
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg font-bold btn-primary mt-4 disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  "Confirm Donation"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
