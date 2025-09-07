'use client';

import React, { useState } from 'react';
import { CheckCircle, ArrowUpRight, Sparkles, Zap, Users, Palette, MessageCircle, Wand2 } from 'lucide-react';

interface ProductCardProps {
  imageSrc: string;
  name: string;
  features: string[];
  url: string;
  description: string;
  tags: string[];
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  imageSrc, 
  name, 
  features, 
  url, 
  description, 
  tags, 
  gradient,
  icon: IconComponent 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a 
      href={url} 
      target="_blank" 
      rel="noopener noreferrer" 
      className="block group h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-full bg-gradient-to-br from-slate-800/80 to-slate-700/40 backdrop-blur-sm border border-slate-600/50 rounded-3xl overflow-hidden transition-all duration-500 group-hover:border-slate-500/70 group-hover:bg-slate-700/60 group-hover:-translate-y-3 group-hover:shadow-2xl group-hover:shadow-blue-500/10">
        
        {/* Image Container with Overlay */}
        <div className="relative aspect-video bg-gradient-to-br from-slate-700/80 to-slate-600/40 overflow-hidden">
          <img 
            src={imageSrc} 
            alt={`${name} product preview`} 
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
          />
          
          {/* Gradient overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t ${gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
          
          {/* Icon overlay */}
          <div className="absolute top-4 right-4 w-12 h-12 bg-slate-900/80 backdrop-blur-sm border border-slate-600 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <IconComponent className="w-6 h-6 text-white" />
          </div>
          
          {/* Launch arrow */}
          <div className="absolute top-4 left-4 w-10 h-10 bg-blue-600/80 backdrop-blur-sm rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform -translate-x-2 group-hover:translate-x-0">
            <ArrowUpRight className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="bg-slate-700/60 border border-slate-600/40 text-slate-300 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 group-hover:bg-slate-600/60 group-hover:text-white"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 mb-3">
            <h3 className="text-2xl font-bold text-white group-hover:text-blue-100 transition-colors duration-300">
              {name}
            </h3>
            <div className={`w-2 h-2 rounded-full ${isHovered ? 'bg-green-400' : 'bg-slate-500'} transition-all duration-300`}></div>
          </div>
          
          <p className="text-slate-400 text-sm mb-6 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
            {description}
          </p>

          {/* Features */}
          <ul className="space-y-3">
            {features.map((feature, idx) => (
              <li 
                key={idx} 
                className="flex items-start gap-3 text-sm text-slate-300 group-hover:text-slate-200 transition-colors duration-300"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5 group-hover:text-blue-300 transition-colors duration-300" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* CTA Button */}
          <div className="mt-6 pt-4 border-t border-slate-700/50">
            <div className="flex items-center justify-between">
              <span className="text-blue-400 font-semibold text-sm group-hover:text-blue-300 transition-colors duration-300">
                Try it now
              </span>
              <ArrowUpRight className="w-4 h-4 text-blue-400 group-hover:text-blue-300 transition-all duration-300 transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
          </div>
        </div>
      </div>
    </a>
  );
};

const ProductsSection: React.FC = () => {
  const products = [
    {
      imageSrc: "/cp.png",
      name: "NovaPerson",
      description: "Engage in meaningful conversations with history's greatest minds through advanced AI personas.",
      features: [
        "Conversations with the Greatest Minds",
        "AI-Powered Persona Intelligence", 
        "Open-Source & Community Driven"
      ],
      tags: ["AI Chat", "Historical", "Open Source"],
      gradient: "from-purple-600/30 to-blue-600/30",
      icon: MessageCircle,
      url: "https://novapersona-eight.vercel.app/"
    },
    {
      imageSrc: "/craftix.png",
      name: "Craftix",
      description: "Create stunning YouTube thumbnails instantly with AI-powered design suggestions and customizable templates.",
      features: [
        "Create Stunning YouTube Thumbnails Instantly",
        "AI-Powered Design Suggestions",
        "Customizable Templates & Styles"
      ],
      tags: ["Design", "YouTube", "AI-Powered"],
      gradient: "from-orange-600/30 to-red-600/30", 
      icon: Palette,
      url: "https://craftix-product.vercel.app/"
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-slate-900 via-slate-900/95 to-indigo-900/10 text-white relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-gradient-to-r from-indigo-600/5 to-blue-600/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Enhanced Section Header */}
        <div className="text-center mb-20 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-300 font-medium">Explore Our Products</span>
          </div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-8 leading-tight">
            Our Other AI Products for 
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Every Need
            </span>
          </h2>
          
          <p className="text-xl text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Discover our suite of powerful, intuitive AI tools designed to enhance productivity and creativity across different domains.
          </p>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">2+</div>
              <div className="text-sm text-slate-400">AI Products</div>
            </div>
            <div className="w-px h-12 bg-slate-700"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">1k+</div>
              <div className="text-sm text-slate-400">Active Users</div>
            </div>
            <div className="w-px h-12 bg-slate-700"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">100%</div>
              <div className="text-sm text-slate-400">Open Source</div>
            </div>
          </div>
        </div>

        {/* Enhanced Products Grid */}
        <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
          {products.map((product, index) => (
            <ProductCard 
              key={index}
              {...product}
            />
          ))}
        </div>

        {/* Coming Soon Teaser */}
        <div className="mt-20 text-center">
          <div className="bg-gradient-to-r from-slate-800/60 to-slate-700/40 backdrop-blur-sm border border-slate-600/50 rounded-2xl p-8 max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Wand2 className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">More Coming Soon</h3>
            </div>
            <p className="text-slate-300 mb-6">
              We're working on exciting new AI tools. Stay tuned for revolutionary products that will transform how you work with AI.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="bg-purple-500/10 border border-purple-500/30 text-purple-300 px-3 py-1 rounded-full text-sm">
                AI Writing Assistant
              </span>
              <span className="bg-green-500/10 border border-green-500/30 text-green-300 px-3 py-1 rounded-full text-sm">
                Code Generator
              </span>
              <span className="bg-blue-500/10 border border-blue-500/30 text-blue-300 px-3 py-1 rounded-full text-sm">
                Data Analyzer
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;