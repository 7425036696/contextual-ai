'use client';

import React, { useState, useEffect } from 'react';
import {
  Heart,
  Coffee,
  Zap,
  Gift,
  Github,
  Twitter,
  Mail,
  Sparkles,
  Star,
  Copy,
  Check
} from 'lucide-react';

const SupportMyWork: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [animatedHearts, setAnimatedHearts] = useState<number[]>([]);

  const upiId = "punyanshsingla@okicici";

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Floating hearts animation
  useEffect(() => {
    const interval = setInterval(() => {
      const newHeart = Date.now();
      setAnimatedHearts(prev => [...prev.slice(-4), newHeart]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const cleanup = setTimeout(() => {
      setAnimatedHearts(prev => prev.slice(1));
    }, 4000);

    return () => clearTimeout(cleanup);
  }, [animatedHearts]);

  const supportReasons = [
    { 
      icon: Heart, 
      title: 'Show Your Appreciation', 
      description: 'Your support is a powerful motivator to keep this project alive and growing.',
      color: 'from-pink-500 to-rose-500'
    },
    { 
      icon: Coffee, 
      title: 'Fuel Development', 
      description: 'Help power late-night coding sessions and creative breakthroughs.',
      color: 'from-amber-500 to-orange-500'
    },
    { 
      icon: Zap, 
      title: 'Accelerate Features', 
      description: 'Enable faster feature releases and the addition of new AI capabilities.',
      color: 'from-yellow-500 to-amber-500'
    },
    { 
      icon: Gift, 
      title: 'Unlock the Future', 
      description: 'Contribute to building a more advanced and feature-rich platform for everyone.',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-900/20 text-white relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-gradient-to-r from-pink-600/10 to-blue-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Floating hearts */}
      <div className="absolute inset-0 pointer-events-none">
        {animatedHearts.map((heart) => (
          <Heart 
            key={heart}
            className="absolute w-6 h-6 text-pink-400/30 animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${2 + Math.random() * 2}s`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Enhanced Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-blue-300 font-medium">Support Open Source</span>
            </div>
            
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
              Support My Work
            </h2>
            
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              If you find value in this project, consider supporting its continued development. Your contribution helps cover server costs and fuels future innovation.
            </p>
            
            <div className="flex items-center justify-center gap-3 text-slate-400">
              <div className="flex -space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <Heart className="w-5 h-5 text-pink-400 animate-pulse" />
              <span className="font-medium">Made with passion by an independent developer</span>
            </div>
          </div>

          {/* Enhanced QR Code Section */}
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-700/50 backdrop-blur-xl border border-slate-600/50 rounded-3xl p-10 mb-20 shadow-2xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-300 font-medium">UPI Payment Active</span>
              </div>

              <h3 className="text-3xl font-bold text-white mb-4">Quick Support via UPI</h3>
              <p className="text-slate-300 mb-8 max-w-md mx-auto">
                Use any UPI app to scan the QR code or copy the UPI ID. Every contribution, big or small, makes a difference!
              </p>

              <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
                {/* QR Code */}
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative w-56 h-56 bg-white rounded-2xl flex items-center justify-center p-4 shadow-2xl transform transition-transform group-hover:scale-105">
                    <img src="/qr.png" alt="UPI QR Code" className="rounded-lg w-full h-full object-contain" />
                  </div>
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-1">
                    <span className="text-xs text-slate-300">Scan with any UPI app</span>
                  </div>
                </div>

                {/* UPI ID Copy */}
                <div className="text-center">
                  <p className="text-slate-400 mb-4">Or copy UPI ID:</p>
                  <div className="bg-slate-900/50 border border-slate-600 rounded-xl p-4 mb-4">
                    <code className="text-blue-300 font-mono text-lg">{upiId}</code>
                  </div>
                  <button
                    onClick={handleCopyUPI}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy UPI ID
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-8 p-4 bg-slate-900/30 border border-slate-700/50 rounded-xl">
                <p className="text-sm text-slate-400">
                  💡 <strong>Tip:</strong> Currently accepting payments via UPI within India. International supporters can star the project on GitHub!
                </p>
              </div>
            </div>
          </div>

          {/* Enhanced Why Support Matters */}
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-6">Why Your Support Matters</h3>
            <p className="text-lg text-slate-300 mb-12 max-w-2xl mx-auto">
              Your contribution directly enables continued research, covers infrastructure costs, and allows for countless hours of development to bring new features to life.
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              {supportReasons.map((item, index) => (
                <div key={index} className="group">
                  <div className="h-full bg-gradient-to-br from-slate-800/60 to-slate-700/30 backdrop-blur-sm border border-slate-600/50 rounded-2xl p-8 transition-all duration-300 hover:border-slate-500/70 hover:bg-slate-700/50 transform hover:-translate-y-2">
                    <div className="flex items-start gap-6">
                      <div className={`w-16 h-16 bg-gradient-to-r ${item.color} rounded-2xl flex-shrink-0 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <item.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-xl font-bold text-white mb-3 group-hover:text-blue-100 transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Call to action */}
          <div className="text-center bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-2xl p-8">
            <h4 className="text-2xl font-bold text-white mb-4">Ready to Support?</h4>
            <p className="text-slate-300 mb-6">Every contribution helps build better AI tools for everyone</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="bg-green-500/10 border border-green-500/30 text-green-300 px-4 py-2 rounded-full text-sm font-medium">
                ₹10 • Buy me a chai ☕
              </span>
              <span className="bg-blue-500/10 border border-blue-500/30 text-blue-300 px-4 py-2 rounded-full text-sm font-medium">
                ₹50 • Support development 🚀
              </span>
              <span className="bg-purple-500/10 border border-purple-500/30 text-purple-300 px-4 py-2 rounded-full text-sm font-medium">
                ₹100 • Fuel innovation ⚡
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SupportMyWork;