'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

// Icons (using simple emoji for now, can replace with lucide-react)
const icons = {
  zap: '⚡',
  target: '🎯',
  chart: '📈',
  clock: '⏱️',
  users: '👥',
  mobile: '📱',
  check: '✓',
  star: '⭐',
  trendingUp: '📊',
  building: '🏢',
  home: '🏠',
  phone: '📞'
};

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If authenticated, redirect to dashboard
  if (!loading && user) {
    router.push('/dashboard');
    return null;
  }

  const handleDemoRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // TODO: Send to backend or Calendly
    setTimeout(() => {
      alert('Thank you! We\'ll contact you within 24 hours for your free demo.');
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{icons.home}</span>
              <span className="text-xl font-bold text-[#2563EB]">
                AI Revenue Engine
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#how-it-works" className="text-gray-600 hover:text-[#2563EB] transition">
                How It Works
              </a>
              <a href="#features" className="text-gray-600 hover:text-[#2563EB] transition">
                Features
              </a>
              <a href="#pricing" className="text-gray-600 hover:text-[#2563EB] transition">
                Pricing
              </a>
              <a href="#testimonials" className="text-gray-600 hover:text-[#2563EB] transition">
                Results
              </a>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/login')}
                className="text-gray-600 hover:text-[#2563EB] font-medium"
              >
                Login
              </button>
              <button
                onClick={() => router.push('/signup')}
                className="bg-[#2563EB] text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Start Free Trial
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            {icons.star} Trusted by 50+ Real Estate Agents in India
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Close <span className="text-[#2563EB]">30% More</span><br />
            Real Estate Deals.<br />
            <span className="text-gray-600 text-4xl md:text-5xl">Automatically.</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            AI that responds to every property inquiry on WhatsApp within <strong>30 seconds</strong>, 
            qualifies leads, and follows up for 30 days. So you focus on closing deals.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <button
              onClick={() => router.push('/signup')}
              className="bg-[#2563EB] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
            >
              Start 14-Day Free Trial
            </button>
            <button
              onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-[#2563EB] border-2 border-[#2563EB] px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-50 transition"
            >
              Watch 60-Second Demo
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-4xl font-bold text-[#2563EB]">30 sec</div>
              <div className="text-gray-600 mt-2">Average Response Time</div>
              <div className="text-sm text-gray-500">vs 2 hours manually</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-4xl font-bold text-emerald-600">+35%</div>
              <div className="text-gray-600 mt-2">Avg. Conversion Increase</div>
              <div className="text-sm text-gray-500">from 3% to 4.5%</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="text-4xl font-bold text-amber-600">2-3</div>
              <div className="text-gray-600 mt-2">Extra Deals/Month</div>
              <div className="text-sm text-gray-500">₹10-20 lakhs additional revenue</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            How It Works — <span className="text-[#2563EB]">3 Simple Steps</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: icons.phone,
                title: "Lead Arrives",
                desc: "A property inquiry comes in from MagicBricks, 99acres, your website, or WhatsApp.",
                time: "Instant"
              },
              {
                icon: icons.zap,
                title: "AI Responds in 30s",
                desc: "Our AI sends a personalized WhatsApp reply, qualifies the lead, and books a site visit automatically.",
                time: "< 30 seconds"
              },
              {
                icon: icons.target,
                title: "You Close the Deal",
                desc: "Follow up with hot leads (score >80). The AI handles all follow-ups for 30 days.",
                result: "25-40% more deals"
              }
            ].map((step, idx) => (
              <div key={idx} className="text-center">
                <div className="w-20 h-20 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
                  {step.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-600 mb-4">{step.desc}</p>
                <div className="inline-block bg-blue-100 text-[#2563EB] px-4 py-2 rounded-full text-sm font-semibold">
                  {step.time || step.result}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            Built for <span className="text-[#2563EB]">Real Estate Agents</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: icons.clock,
                title: "30-Second Responses",
                desc: "AI replies to EVERY inquiry within 30 seconds. Never miss a hot lead again."
              },
              {
                icon: icons.target,
                title: "AI Lead Scoring (0-100)",
                desc: "Know exactly which leads to call first. Hot leads (80+) flagged automatically."
              },
              {
                icon: icons.mobile,
                title: "WhatsApp-Native",
                desc: "Works entirely on WhatsApp — where your buyers already are. No app to install."
              },
              {
                icon: icons.chart,
                title: "Real Estate Dashboard",
                desc: "Track response time, conversion rate, revenue forecast, and agent performance."
              },
              {
                icon: icons.trendingUp,
                title: "Automated Follow-ups",
                desc: "9 pre-built sequences: welcome, property options, site visit reminders, post-visit, re-activation."
              },
              {
                icon: icons.building,
                title: "MagicBricks & 99acres Integration",
                desc: "Import leads directly from India's top property portals. Auto-capture all fields."
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-20 px-4 bg-[#2563EB] text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            The Math is Simple
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur p-8 rounded-xl">
              <div className="text-5xl font-bold mb-2">₹10K</div>
              <div className="text-xl opacity-90">Our Monthly Cost</div>
            </div>
            <div className="bg-white/10 backdrop-blur p-8 rounded-xl">
              <div className="text-5xl font-bold mb-2">1 Extra Deal</div>
              <div className="text-xl opacity-90">Per Month Minimum</div>
            </div>
            <div className="bg-emerald-400 text-gray-900 p-8 rounded-xl">
              <div className="text-5xl font-bold mb-2">₹5 Lakhs</div>
              <div className="text-xl font-semibold">Additional Revenue</div>
            </div>
          </div>
          <p className="mt-8 text-2xl font-semibold">
            That&apos;s a <span className="text-amber-300">5,000% ROI</span>. One extra deal pays for 10 years.
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-center text-gray-600 mb-16">
            No setup fees. No hidden costs. Cancel anytime.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Starter",
                price: "₹4,999",
                period: "/month",
                leads: "200 leads",
                agents: "1 agent",
                features: ["WhatsApp automation", "AI lead scoring", "Basic analytics", "Email support"]
              },
              {
                name: "Pro",
                price: "₹9,999",
                period: "/month",
                leads: "500 leads",
                agents: "5 agents",
                popular: true,
                features: ["Everything in Starter", "Multi-channel (SMS/Email)", "Priority support", "Custom templates", "API access"]
              },
              {
                name: "Enterprise",
                price: "₹19,999",
                period: "/month",
                leads: "Unlimited",
                agents: "Unlimited",
                features: ["Everything in Pro", "Unlimited leads", "Dedicated account manager", "Custom integrations", "On-premise option"]
              }
            ].map((plan, idx) => (
              <div
                key={idx}
                className={`relative p-8 rounded-2xl shadow-xl ${plan.popular ? 'bg-[#2563EB] text-white scale-105' : 'bg-white'}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold">{plan.price}</span>
                  <span className={plan.popular ? 'text-blue-100' : 'text-gray-500'}>{plan.period}</span>
                </div>
                <p className={`mb-6 ${plan.popular ? 'text-blue-100' : 'text-gray-600'}`}>
                  {plan.leads} • {plan.agents}
                </p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span>{icons.check}</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 rounded-xl font-semibold transition ${
                    plan.popular
                      ? 'bg-white text-[#2563EB] hover:bg-gray-100'
                      : 'bg-[#2563EB] text-white hover:bg-blue-700'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">
            Real Results from <span className="text-[#2563EB]">Real Estate Agents</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Rajesh Sharma",
                role: "Real Estate Agent, Mumbai",
                result: "Closed 2 extra deals in first 15 days",
                revenue: "₹10 lakhs additional",
                quote: "I was losing 80% of my leads because I couldn't reply fast enough. Now the AI handles everything. Best investment ever."
              },
              {
                name: "Priya Singh",
                role: "Property Consultant, Bangalore",
                result: "Conversion jumped from 2.5% to 4.8%",
                revenue: "92% increase in qualified leads",
                quote: "The AI scoring tells me exactly which leads to call first. I'm closing 60% more deals with half the effort."
              },
              {
                name: "Amit Patel",
                role: "Brokerage Owner, Delhi",
                result: "5 agents, 12 deals/month (was 8)",
                revenue: "₹40 lakhs/month pipeline",
                quote: "My team used to fight over leads. Now the AI qualifies and assigns automatically. Team productivity doubled."
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white p-8 rounded-xl shadow-lg">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-[#2563EB] rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <div className="font-bold">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.role}</div>
                  </div>
                </div>
                <div className="mb-4">
                  <div className="text-emerald-600 font-bold">{testimonial.result}</div>
                  <div className="text-sm text-gray-600">{testimonial.revenue}</div>
                </div>
                <p className="text-gray-700 italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="demo" className="py-20 px-4 bg-[#2563EB] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Close More Deals?
          </h2>
          <p className="text-xl mb-10 opacity-90">
            Join 50+ real estate agents already using AI to increase their conversion by 30%.
            <br />
            <strong>First 10 agents get 50% off forever.</strong>
          </p>
          <form onSubmit={handleDemoRequest} className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-6 py-3 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-300"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-400 text-gray-900 px-8 py-3 rounded-xl font-bold hover:bg-amber-300 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Get Started'}
            </button>
          </form>
          <p className="mt-4 text-sm opacity-75">
            No credit card required. 14-day free trial.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">{icons.home}</span>
              <span className="text-xl font-bold text-white">
                AI Revenue Engine
              </span>
            </div>
            <p className="text-sm">
              Helping real estate agents close more deals with AI automation.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#features" className="hover:text-white transition">Features</a></li>
              <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
              <li><a href="#" className="hover:text-white transition">Integrations</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition">About</a></li>
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Careers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>📧 sales@airevenueengine.com</li>
              <li>📞 +91 98765 43210</li>
              <li>📍 Mumbai, India</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          © 2024 AI Revenue Engine. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
