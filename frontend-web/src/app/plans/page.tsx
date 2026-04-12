"use client";

import { useEffect, useState } from 'react';

interface Plan { _id: string; name: string; price: number; billingCycle: string; features: string[] }

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/plans');
      const data = await res.json();
      if (res.ok) setPlans(data.plans || []);
    } catch (err) {
      console.error('Failed to load plans', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-6">Subscription Plans</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div key={p._id} className="border rounded-lg p-6 shadow-sm bg-white">
            <h2 className="text-xl font-semibold mb-2">{p.name}</h2>
            <p className="text-3xl font-bold mb-2">${p.price}{p.billingCycle === 'monthly' ? '/mo' : '/yr'}</p>
            <ul className="mb-4 text-sm text-gray-600 space-y-1">
              {p.features.map((f, i) => <li key={i}>• {f}</li>)}
            </ul>
            <button className="w-full py-2 bg-indigo-600 text-white rounded">Choose plan</button>
          </div>
        ))}
      </div>
    </div>
  );
}
