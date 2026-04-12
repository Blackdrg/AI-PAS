"use client";

import { useEffect, useState } from 'react';
import { useToast } from '@/context/ToastContext';
import ConfirmModal from './ConfirmModal';

interface Plan { _id?: string; name: string; price: number; billingCycle: string; features: string[]; isActive?: boolean }

export default function PlanManagement() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [billing, setBilling] = useState('monthly');
  const [features, setFeatures] = useState('');
  const toast = useToast();

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/plans');
      const data = await res.json();
      if (res.ok) setPlans(data.plans || []);
    } catch (err) {
      console.error(err);
      toast.show('Failed to load plans');
    } finally { setLoading(false); }
  };

  const handleCreate = async (e: any) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('admin_token');
      const body = { name, price, billingCycle: billing, features: features.split('\n').map(s => s.trim()).filter(Boolean) };
      const res = await fetch('http://localhost:5000/api/plans', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) {
        toast.show('Plan created');
        setShowCreate(false); setName(''); setPrice(0); setFeatures('');
        await fetchPlans();
      } else toast.show(data.message || 'Failed to create plan');
    } catch (err) { console.error(err); toast.show('Failed to create plan'); }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/plans/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) { toast.show('Plan deleted'); await fetchPlans(); } else toast.show(data.message || 'Failed to delete');
    } catch (err) { console.error(err); toast.show('Failed to delete plan'); }
    finally { setConfirmDeleteId(null); }
  };

  const handleEdit = (p: Plan) => {
    setEditingPlan(p);
    setShowCreate(true);
    setName(p.name);
    setPrice(p.price);
    setBilling(p.billingCycle || 'monthly');
    setFeatures((p.features || []).join('\n'));
  };

  const handleUpdate = async (e: any) => {
    e.preventDefault();
    if (!editingPlan || !editingPlan._id) return;
    try {
      const token = localStorage.getItem('admin_token');
      const body = { name, price, billingCycle: billing, features: features.split('\n').map(s => s.trim()).filter(Boolean) };
      const res = await fetch(`http://localhost:5000/api/plans/${editingPlan._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) { toast.show('Plan updated'); setShowCreate(false); setEditingPlan(null); await fetchPlans(); }
      else toast.show(data.message || 'Failed to update plan');
    } catch (err) { console.error(err); toast.show('Failed to update plan'); }
  };

  if (loading) return <div className="h-64 flex items-center justify-center">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Plans</h2>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-indigo-600 text-white rounded">Create Plan</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div key={p._id} className="border rounded-xl p-6 bg-white shadow-md flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <span className="inline-block text-indigo-500">💳</span>
                {p.name}
              </h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div className="text-2xl font-bold mb-2 text-indigo-700">${p.price}{p.billingCycle === 'monthly' ? '/mo' : '/yr'}</div>
            <ul className="text-sm mb-4">
              {p.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 py-1">
                  <span className="text-gray-700">• {f}</span>
                  {editingPlan && editingPlan._id === p._id && (
                    <button
                      className="ml-2 text-xs text-red-500 hover:underline"
                      onClick={() => {
                        // Remove feature inline
                        const newFeatures = features.split('\n').filter((x, idx) => idx !== i);
                        setFeatures(newFeatures.join('\n'));
                      }}
                      title="Remove feature"
                    >✕</button>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex space-x-2">
              <button onClick={() => handleEdit(p)} className="px-3 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition">✏️ Edit</button>
              <button onClick={() => setConfirmDeleteId(p._id)} className="px-3 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 transition">🗑️ Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-start p-6">
          <div className="mx-auto bg-white rounded-md p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4">{editingPlan ? 'Edit Plan' : 'Create Plan'}</h3>
            <form onSubmit={editingPlan ? handleUpdate : handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm">Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border rounded-md p-2" />
              </div>
              <div>
                <label className="block text-sm">Price (USD)</label>
                <input type="number" required value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-1 block w-full border rounded-md p-2" />
              </div>
              <div>
                <label className="block text-sm">Billing Cycle</label>
                <select value={billing} onChange={(e) => setBilling(e.target.value)} className="mt-1 block w-full border rounded-md p-2">
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm">Features (one per line or CSV)</label>
                <textarea
                  value={features}
                  onChange={(e) => setFeatures(e.target.value)}
                  className="mt-1 block w-full border rounded-md p-2 h-28"
                  placeholder="Enter features, one per line or paste CSV (comma separated)"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="px-2 py-1 text-xs bg-gray-100 rounded border"
                    onClick={() => {
                      // Convert CSV to lines
                      setFeatures(features.split(',').map(s => s.trim()).filter(Boolean).join('\n'));
                      toast.show('Converted CSV to lines', 'Undo', () => setFeatures(features));
                    }}
                  >Convert CSV to lines</button>
                  <button
                    type="button"
                    className="px-2 py-1 text-xs bg-gray-100 rounded border"
                    onClick={() => {
                      // Add a new feature inline
                      setFeatures(features + (features.trim() ? '\n' : '') + 'New Feature');
                    }}
                  >Add Feature</button>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => { setShowCreate(false); setEditingPlan(null); }} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">{editingPlan ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal open={!!confirmDeleteId} title="Delete plan" message="This will permanently delete the plan. Continue?" onConfirm={() => handleDelete(confirmDeleteId || undefined)} onCancel={() => setConfirmDeleteId(null)} />
    </div>
  );
}
