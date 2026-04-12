import React from 'react';
import AutomationDemo from './AutomationDemo';
import ContactForm from './ContactForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0B0F19] text-white font-sans selection:bg-blue-500/30 relative overflow-hidden">
      {/* Ambient Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative border-b border-slate-800/50">
        <div className="max-w-6xl mx-auto px-4 py-24 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Next-Gen Automation Engine
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-8 leading-tight">
            AI-Powered Automation <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400">
              for Small & Medium Businesses
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Streamline your operations, reduce costs, and scale faster with our intelligent automation solutions designed specifically for SMEs.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="#demo" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all transform hover:-translate-y-1 shadow-lg shadow-blue-500/30 animate-pulse hover:animate-none">
              Try Demo
            </a>
            <a href="#features" className="px-8 py-4 bg-slate-800/50 text-white border border-slate-700 font-bold rounded-xl hover:bg-slate-800 transition-all backdrop-blur-sm">
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 max-w-6xl mx-auto px-4 relative z-10">
        <h2 className="text-4xl font-bold text-center mb-16 text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400">Why Choose Our Automation?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-8 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-blue-500/50 transition-all hover:shadow-2xl hover:shadow-blue-500/10 group backdrop-blur-sm animate-in fade-in slide-in-from-bottom-8 duration-700 hover:-translate-y-2">
            <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 text-blue-400 text-3xl group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="text-2xl font-bold mb-4 text-white">Instant Processing</h3>
            <p className="text-slate-400 leading-relaxed">Process documents, emails, and data entry tasks in milliseconds instead of hours.</p>
          </div>
          <div className="p-8 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-green-500/50 transition-all hover:shadow-2xl hover:shadow-green-500/10 group backdrop-blur-sm animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 hover:-translate-y-2">
            <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-6 text-green-400 text-3xl group-hover:scale-110 transition-transform">🤖</div>
            <h3 className="text-2xl font-bold mb-4 text-white">Smart Decisions</h3>
            <p className="text-slate-400 leading-relaxed">Our AI agents categorize and route tasks intelligently without human intervention.</p>
          </div>
          <div className="p-8 bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-purple-500/50 transition-all hover:shadow-2xl hover:shadow-purple-500/10 group backdrop-blur-sm animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 hover:-translate-y-2">
            <div className="w-14 h-14 bg-purple-500/10 rounded-xl flex items-center justify-center mb-6 text-purple-400 text-3xl group-hover:scale-110 transition-transform">📈</div>
            <h3 className="text-2xl font-bold mb-4 text-white">Scalable Growth</h3>
            <p className="text-slate-400 leading-relaxed">Handle 10x the workload without increasing your headcount or overhead.</p>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section id="demo" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F19] via-slate-900/50 to-[#0B0F19] -z-10" />
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-white">Experience the Power</h2>
            <p className="text-slate-400 text-lg">Try our text analysis automation engine right now.</p>
          </div>
          
          <AutomationDemo />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 bg-[#05080f]">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-500">
          <p>&copy; {new Date().getFullYear()} AI Automation Solutions for SMEs. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}