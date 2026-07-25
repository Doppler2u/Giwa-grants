"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Bot, Coins, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import Navbar from "@/components/Navbar";
import PersonaModal from "@/components/PersonaModal";

export default function Home() {
  useEffect(() => {
    // Initial Hero Animation
    gsap.fromTo(
      ".hero-text",
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: "power3.out" }
    );

    // Scroll Animation Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-inview", "true");
          }
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll(".scroll-anim").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center overflow-x-hidden">
      <Navbar />
      <PersonaModal />

      {/* Full Screen Hero Section */}
      <section className="w-full min-h-[90vh] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden pt-8">
        {/* Animated Background Gradients */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen"></div>
        
        {/* Infinite Image Reel */}
        <div className="w-full max-w-[100vw] overflow-hidden mb-12 relative flex py-4 z-0 opacity-40 hover:opacity-100 transition-opacity duration-700">
          <div className="flex w-max animate-marquee gap-4">
            {[
              { img: "/zk.png", title: "Zero-Knowledge Network" },
              { img: "/defi.png", title: "DeFi Liquidity Hub" },
              { img: "/desci.png", title: "OpenScience DAO" },
              { img: "/p3_refi.jpg", title: "ReFi Carbon Tracker" },
              { img: "/p4_socialfi.jpg", title: "SocialFi Connect" },
              { img: "/p5_gamefi.jpg", title: "Cyberpunk MetaGame" },
              { img: "/p6_ai.jpg", title: "AI Compute Nodes" },
              { img: "/p7_did.jpg", title: "DID Shield" },
              { img: "/p8_rwa.jpg", title: "RWA Tokenizer" },
              { img: "/p9_yield.jpg", title: "Yield Aggregator V3" },
              { img: "/p10_storage.jpg", title: "IPFS Cloud Storage" },
              { img: "/p11_nft.jpg", title: "NFT VIP Ticketing" },
              { img: "/p12_bridge.jpg", title: "Cosmic Bridge Protocol" }
            ].map((item, i) => (
              <React.Fragment key={`original-${i}`}>
                <div className="w-48 h-32 md:w-56 md:h-36 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg relative group">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="text-white text-sm font-bold truncate">{item.title}</span>
                  </div>
                </div>
              </React.Fragment>
            ))}
            {/* Duplicate for infinite seamless scrolling */}
            {[
              { img: "/zk.png", title: "Zero-Knowledge Network" },
              { img: "/defi.png", title: "DeFi Liquidity Hub" },
              { img: "/desci.png", title: "OpenScience DAO" },
              { img: "/p3_refi.jpg", title: "ReFi Carbon Tracker" },
              { img: "/p4_socialfi.jpg", title: "SocialFi Connect" },
              { img: "/p5_gamefi.jpg", title: "Cyberpunk MetaGame" },
              { img: "/p6_ai.jpg", title: "AI Compute Nodes" },
              { img: "/p7_did.jpg", title: "DID Shield" },
              { img: "/p8_rwa.jpg", title: "RWA Tokenizer" },
              { img: "/p9_yield.jpg", title: "Yield Aggregator V3" },
              { img: "/p10_storage.jpg", title: "IPFS Cloud Storage" },
              { img: "/p11_nft.jpg", title: "NFT VIP Ticketing" },
              { img: "/p12_bridge.jpg", title: "Cosmic Bridge Protocol" }
            ].map((item, i) => (
              <React.Fragment key={`duplicate-${i}`}>
                <div className="w-48 h-32 md:w-56 md:h-36 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg relative group">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="text-white text-sm font-bold truncate">{item.title}</span>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
          {/* Edge Fades */}
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0b101e] to-transparent pointer-events-none"></div>
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0b101e] to-transparent pointer-events-none"></div>
        </div>
        
        <div className="w-full max-w-5xl space-y-8 z-10 -mt-8">
          <h1 className="hero-text text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Fund the Future on <br/><span className="gradient-text">GIWA</span>
          </h1>
          <p className="hero-text text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto">
            The world's first Sybil-resistant Quadratic Funding platform. <br/>Backed by institutional KYC, driven by community consensus.
          </p>
          <div className="hero-text pt-8 flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center">
            <button 
              onClick={() => document.getElementById("learn-more")?.scrollIntoView({ behavior: "smooth" })}
              className="px-8 py-4 rounded-full font-bold bg-white/10 hover:bg-white/20 transition-all border border-white/10"
            >
              How It Works
            </button>
            <Link 
              href="/dashboard"
              className="btn-primary px-8 py-4 text-lg w-full sm:w-auto"
            >
              Explore dApp Dashboard
            </Link>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-12 animate-bounce opacity-50">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
        </div>
      </section>

      {/* The Problem Section */}
      <section id="learn-more" className="w-full min-h-[70vh] flex flex-col items-center justify-center px-4 py-24 relative border-t border-white/5 bg-black/40">
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0">
            <h2 className="text-4xl md:text-5xl font-bold text-red-400">The Sybil Problem</h2>
            <p className="text-xl text-gray-300 leading-relaxed">
              Quadratic Funding is the most democratic way to allocate public goods. However, traditional platforms are vulnerable to <strong>Sybil Attacks</strong>.
            </p>
            <p className="text-lg text-gray-400 leading-relaxed">
              Malicious actors program bots to create thousands of fake wallets, artificially inflating their donation counts and stealing the matching pool funds from legitimate builders.
            </p>
          </div>
          <div className="glass-panel p-8 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 delay-200 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0 border-red-500/20 bg-red-500/5">
            <div className="flex justify-center items-center gap-4 mb-6 text-red-400">
              <Bot size={48} />
              <Coins size={48} className="text-yellow-500" />
              <Bot size={48} />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-center">Standard Web3 Grants</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center gap-3"><XCircle size={20} className="text-red-400" /> Bots manipulate votes</li>
              <li className="flex items-center gap-3"><XCircle size={20} className="text-red-400" /> Scammers create ghost projects</li>
              <li className="flex items-center gap-3"><XCircle size={20} className="text-red-400" /> Matching pools drained unfairly</li>
            </ul>
          </div>
        </div>
      </section>

      {/* The Solution Section */}
      <section className="w-full min-h-[70vh] flex flex-col items-center justify-center px-4 py-24 relative border-t border-white/5">
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="glass-panel p-8 order-2 md:order-1 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0 border-green-500/20 bg-green-500/5">
            <div className="flex justify-center items-center mb-6 text-green-400">
              <ShieldCheck size={64} />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-center">GiwaGrants Architecture</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center gap-3"><CheckCircle2 size={20} className="text-green-400" /> UPBIT KOREA KYC validation</li>
              <li className="flex items-center gap-3"><CheckCircle2 size={20} className="text-green-400" /> On-chain credential required</li>
              <li className="flex items-center gap-3"><CheckCircle2 size={20} className="text-green-400" /> 100% genuine human interaction</li>
            </ul>
          </div>
          <div className="space-y-6 order-1 md:order-2 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 delay-200 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0">
            <h2 className="text-4xl md:text-5xl font-bold text-green-400">The GIWA Solution</h2>
            <p className="text-xl text-gray-300 leading-relaxed">
              GiwaGrants natively integrates with GIWA's <strong>OnchainVerifiable</strong> protocol. 
            </p>
            <p className="text-lg text-gray-400 leading-relaxed">
              By requiring both project creators and donors to pass rigorous institutional KYC (like UPBIT KOREA) before their transactions are accepted by our smart contract, we guarantee a completely secure, bot-free funding ecosystem.
            </p>
          </div>
        </div>
      </section>

      {/* Technical Implementation Section */}
      <section className="w-full min-h-[70vh] flex flex-col items-center justify-center px-4 py-24 relative border-t border-white/5 bg-black/40">
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0">
            <h2 className="text-4xl md:text-5xl font-bold text-cyan-400">Technical Integration</h2>
            <p className="text-xl text-gray-300 leading-relaxed">
              Implementing <strong>Giwa ID</strong> into your own smart contracts takes exactly three lines of code.
            </p>
            <p className="text-lg text-gray-400 leading-relaxed">
              We leverage the native `OnchainVerifiable` protocol by passing the Giwa Dojang Attester ID directly into our constructor. From there, we simply attach the `onlyVerified` modifier to any critical state-changing functions, completely locking out bots at the protocol layer.
            </p>
          </div>
          <div className="glass-panel p-6 scroll-anim opacity-0 translate-y-10 transition-all duration-1000 delay-200 data-[inview=true]:opacity-100 data-[inview=true]:translate-y-0 relative group">
            <div className="absolute top-0 right-0 p-3 flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
            </div>
            <pre className="text-sm md:text-base font-mono text-left pt-6 overflow-x-auto text-gray-300">
              <code>
<span className="text-pink-400">modifier</span> <span className="text-blue-300">onlyVerified</span>() {'{\n'}
{'  '}<span className="text-pink-400">if</span> (!verifier.<span className="text-blue-300">isVerified</span>(msg.sender, attesterId)) {'{\n'}
{'    '}<span className="text-pink-400">revert</span> <span className="text-blue-300">NotVerified</span>(msg.sender);{'\n'}
{'  }'}{'\n'}
{'  '}<span className="text-cyan-400">_</span>;{'\n'}
{'}\n\n'}
<span className="text-gray-500">{"// Secure your functions instantly"}</span>{'\n'}
<span className="text-pink-400">function</span> <span className="text-blue-300">donate</span>(<span className="text-cyan-400">uint256</span> projectId){'\n'}
{'  '}<span className="text-pink-400">external payable</span> <span className="text-green-400">onlyVerified</span> {'{\n'}
{'    '}<span className="text-gray-500">{"// ... execution logic ..."}</span>{'\n'}
{'}'}
              </code>
            </pre>
          </div>
        </div>
      </section>

    </main>
  );
}
