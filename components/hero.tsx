'use client';

import React, { useState, useEffect } from 'react';
import { Upload, MessageSquare, Zap, FileText, ArrowRight, Sparkles, Bot, Brain, Lightbulb } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Interfaces remain the same
interface ProcessStep {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  color: string;
  borderColor: string;
  shadowColor: string;
  bgGradient: string;
}

interface TrustMetric {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface DemoCard {
  filename: string;
  question: string;
  answer: string;
  iconColor: string;
  position: string;
  rotation: string;
  bgGradient: string;
}

const ContextualAIHero: React.FC = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [textIndex, setTextIndex] = useState<number>(0);

  const rotatingTexts = [
    "Transform your PDFs into intelligent conversations",
    "Get instant answers from any document",
    "Upload, ask, and discover with AI power",
    "Chat with your documents like never before"
  ];

  useEffect(() => {
    setIsVisible(true);
    
    // Process step animation
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % 3);
    }, 3000);

    // Text rotation
    const textInterval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % rotatingTexts.length);
    }, 4000);

    // Mouse tracking for enhanced parallax
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ 
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      clearInterval(stepInterval);
      clearInterval(textInterval);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [rotatingTexts.length]);

  const steps: ProcessStep[] = [
    {
      icon: Upload,
      text: "Upload PDF",
      color: "text-cyan-300",
      borderColor: "border-cyan-400/60",
      shadowColor: "shadow-cyan-500/25",
      bgGradient: "from-cyan-500/20 to-blue-500/20"
    },
    {
      icon: MessageSquare,
      text: "Ask Questions",
      color: "text-blue-300",
      borderColor: "border-blue-400/60",
      shadowColor: "shadow-blue-500/25",
      bgGradient: "from-blue-500/20 to-purple-500/20"
    },
    {
      icon: Zap,
      text: "Get AI Answers",
      color: "text-purple-300",
      borderColor: "border-purple-400/60",
      shadowColor: "shadow-purple-500/25",
      bgGradient: "from-purple-500/20 to-pink-500/20"
    }
  ];

  const trustMetrics: TrustMetric[] = [
    { value: "10k+", label: "Documents Processed", icon: FileText },
    { value: "50k+", label: "Questions Answered", icon: MessageSquare },
    { value: "99.9%", label: "Accuracy Rate", icon: Brain }
  ];

  const demoCards: DemoCard[] = [
    {
      filename: "Research Paper.pdf",
      question: "What are the main findings?",
      answer: "The study reveals three key insights about machine learning applications in healthcare...",
      iconColor: "text-cyan-400",
      position: "absolute top-20 right-10 hidden xl:block",
      rotation: "transform rotate-2 hover:rotate-0",
      bgGradient: "from-cyan-500/10 to-blue-500/10"
    },
    {
      filename: "Technical Manual.pdf",
      question: "How do I configure this?",
      answer: "To configure the system, navigate to Settings and adjust the parameters according to...",
      iconColor: "text-purple-400",
      position: "absolute bottom-32 left-10 hidden xl:block",
      rotation: "transform -rotate-2 hover:rotate-0",
      bgGradient: "from-purple-500/10 to-pink-500/10"
    }
  ];

  const router = useRouter();
  const handleGetStarted = (): void => {
    router.push('/chat');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced background with multiple layers */}
      <div className="absolute inset-0 -z-10">
        {/* Dynamic mouse-following gradient */}
        <div
          className="absolute w-[800px] h-[800px] pointer-events-none rounded-full opacity-30 transition-all duration-1000 ease-out"
          style={{
            left: `${mousePosition.x - 400}px`,
            top: `${mousePosition.y - 400}px`,
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(147, 51, 234, 0.1) 40%, transparent 70%)',
            transform: `translate(${(mousePosition.x - 50) * 0.02}px, ${(mousePosition.y - 50) * 0.02}px)`,
          }}
        />

        {/* Animated gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-full filter blur-3xl animate-pulse animation-delay-1000" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-purple-600/20 to-pink-600/20 rounded-full filter blur-3xl animate-pulse animation-delay-3000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-cyan-500/15 to-blue-500/15 rounded-full filter blur-2xl animate-pulse animation-delay-2000 transform -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none -z-5">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-blue-400/30 to-purple-400/30 rounded-full animate-pulse"
            style={{
              left: `${10 + (i * 7)}%`,
              top: `${15 + (i * 6)}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-6 py-24">
        <div className="max-w-6xl mx-auto">
          {/* Main content */}
          <div className={`text-center transform transition-all duration-1000 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
          }`}>
            {/* Enhanced logo with glow */}
            <div className="flex justify-center mb-12">
              <div className="relative group">
                <div className="w-24 h-24 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-slate-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20 transition-all duration-500 group-hover:scale-110 group-hover:shadow-blue-500/40">
                  <img src="/logo.png" alt="Contextual AI" className="w-12 h-12 rounded-2xl filter brightness-110" />
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
                {/* Rotating ring */}
                <div className="absolute inset-0 w-24 h-24 border-2 border-gradient-to-r from-blue-500/50 via-purple-500/50 to-cyan-500/50 rounded-3xl animate-spin opacity-20 group-hover:opacity-60 transition-opacity duration-500" style={{ animationDuration: '8s' }} />
              </div>
            </div>

            {/* Enhanced main heading with gradient text */}
            <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
              <span className="bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                Contextual AI
              </span>
            </h1>

            {/* Animated subheading */}
            <div className="h-16 mb-8 flex items-center justify-center">
              <p className="text-xl md:text-2xl text-slate-300 max-w-4xl mx-auto leading-relaxed transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
                {rotatingTexts[textIndex]}
              </p>
            </div>

            {/* Enhanced description with highlights */}
            <div className="mb-16 max-w-3xl mx-auto">
              <p className="text-lg text-slate-400 mb-4">
                Upload any PDF or document and get precise, contextual answers.
              </p>
              <p className="text-base text-slate-500">
                Our advanced{' '}
                <span className="relative">
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-semibold">
                    RAG technology
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-sm -z-10" />
                </span>{' '}
                understands your documents, so you don't have to.
              </p>
            </div>

            {/* Enhanced process visualization */}
            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 mb-20">
              {steps.map((step, index) => {
                const IconComponent = step.icon;
                const isActive = currentStep === index;
                return (
                  <div key={index} className="flex flex-col items-center relative group">
                    {/* Step container with enhanced styling */}
                    <div className={`relative w-24 h-24 rounded-3xl border-2 flex items-center justify-center transition-all duration-700 ${
                      isActive
                        ? `${step.borderColor} bg-gradient-to-br ${step.bgGradient} backdrop-blur-sm ${step.color} scale-110 shadow-2xl ${step.shadowColor}`
                        : 'border-slate-700/50 bg-slate-800/30 backdrop-blur-sm text-slate-500 hover:border-slate-600 hover:bg-slate-800/50'
                    }`}>
                      <IconComponent className="w-10 h-10 transition-transform duration-300 group-hover:scale-110" />
                      
                      {/* Active indicator ring */}
                      {isActive && (
                        <div className="absolute inset-0 border-2 border-white/20 rounded-3xl animate-pulse" />
                      )}
                    </div>

                    {/* Step label */}
                    <p className={`mt-6 font-semibold text-lg transition-all duration-500 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
                    }`}>
                      {step.text}
                    </p>

                    {/* Step number */}
                    <div className={`mt-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-700/50 text-slate-500'
                    }`}>
                      {index + 1}
                    </div>

                    {/* Arrow connector */}
                    {index < steps.length - 1 && (
                      <div className={`hidden lg:block absolute left-full top-10 transition-all duration-500 ml-8 ${
                        isActive ? 'opacity-100' : 'opacity-30'
                      }`}>
                        <ArrowRight className="w-8 h-8 text-slate-500" />
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-sm rounded-full" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Enhanced CTA button */}
            <div className="flex justify-center mb-20">
              <button
                onClick={handleGetStarted}
                className="group relative px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-2xl hover:from-blue-500 hover:to-purple-500 transform hover:scale-105 transition-all duration-300 shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 overflow-hidden"
              >
                <div className="flex items-center gap-4 relative z-10">
                  <Upload className="w-6 h-6 transition-transform group-hover:-translate-y-1 group-hover:scale-110" />
                  <span>Start Chatting with PDFs</span>
                  <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
                </div>
                
                {/* Button shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                
                {/* Button glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300 -z-10" />
              </button>
            </div>

            {/* Enhanced trust indicators */}
            <div className="pt-12 border-t border-slate-800/50">
              <p className="text-slate-500 text-sm mb-8 flex items-center justify-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Trusted by researchers, students, and professionals worldwide
              </p>
              
              <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-16">
                {trustMetrics.map((metric, index) => {
                  const IconComponent = metric.icon;
                  return (
                    <React.Fragment key={index}>
                      <div className="text-center group cursor-pointer">
                        <div className="flex items-center justify-center mb-2">
                          <IconComponent className="w-6 h-6 text-slate-500 group-hover:text-blue-400 transition-colors duration-300" />
                        </div>
                        <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent group-hover:from-blue-300 group-hover:to-purple-300 transition-all duration-300">
                          {metric.value}
                        </div>
                        <div className="text-sm text-slate-500 group-hover:text-slate-400 transition-colors duration-300">
                          {metric.label}
                        </div>
                      </div>
                      {index < trustMetrics.length - 1 && (
                        <div className="hidden sm:block w-px h-16 bg-gradient-to-b from-transparent via-slate-700 to-transparent" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Enhanced floating demo cards */}
          {demoCards.map((card, index) => (
            <div key={index} className={card.position}>
              <div className={`bg-slate-800/40 backdrop-blur-xl border border-slate-700/60 rounded-3xl p-6 w-80 ${card.rotation} transition-all duration-500 hover:scale-105 hover:bg-slate-800/60 shadow-2xl hover:shadow-3xl group`}>
                {/* Card header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 bg-gradient-to-br ${card.bgGradient} backdrop-blur-sm rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                    <FileText className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                  <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors duration-300">
                    {card.filename}
                  </span>
                </div>

                {/* Question */}
                <div className="text-sm text-slate-400 mb-4 flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
                  <span>"{card.question}"</span>
                </div>

                {/* AI Response */}
                <div className="text-sm text-slate-300 bg-slate-700/40 backdrop-blur-sm rounded-2xl p-4 border border-slate-600/30">
                  <div className="flex items-start gap-2">
                    <Bot className="w-4 h-4 mt-0.5 text-purple-400 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-purple-300">AI:</span>
                      <span className="ml-2">{card.answer}</span>
                    </div>
                  </div>
                </div>

                {/* Card glow effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.bgGradient} rounded-3xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 -z-10`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContextualAIHero;