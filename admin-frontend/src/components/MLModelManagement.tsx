"use client";
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AnimatedNumber, ButtonRipple, LoadingShimmer } from './Animations';
import { StatCard, cardGradients } from './StatCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MLModelManagement() {
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<any>(null);
  const [training, setTraining] = useState(false);
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetchModels();
    fetchMetrics();
  }, []);

  const fetchModels = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/ml/models', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setModels(data.models);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMetrics = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/ml/metrics', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const trainModel = async (modelId: string) => {
    setTraining(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/ml/train/${modelId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        alert('Model training started successfully');
        fetchModels();
      }
    } catch (err) {
      alert('Failed to start training');
    } finally {
      setTraining(false);
    }
  };

  const deployModel = async (modelId: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/ml/deploy/${modelId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        alert('Model deployed successfully');
        fetchModels();
      }
    } catch (err) {
      alert('Failed to deploy model');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#F1F5F9]">🤖 ML Model Management</h2>

      {/* Model Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon="🎯"
          label="Model Accuracy"
          value={metrics ? `${(metrics.accuracy * 100).toFixed(1)}%` : '0%'}
          trend="2.5% improvement"
          percentage={metrics ? metrics.accuracy * 100 : 0}
          gradient={cardGradients.blue}
        />
        <StatCard
          icon="📊"
          label="Predictions Today"
          value={<AnimatedNumber value={metrics?.predictionsToday || 0} />}
          trend="15% increase"
          percentage={85}
          gradient={cardGradients.green}
        />
        <StatCard
          icon="⚡"
          label="Avg Response Time"
          value={`${metrics?.avgResponseTime || 0}ms`}
          trend="10ms faster"
          percentage={92}
          gradient={cardGradients.amber}
        />
        <StatCard
          icon="🔄"
          label="Training Jobs"
          value={<AnimatedNumber value={metrics?.trainingJobs || 0} />}
          trend="3 active"
          percentage={75}
          gradient={cardGradients.purple}
        />
      </div>

      {/* Model Performance Chart */}
      <motion.div
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">Model Performance Over Time</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={metrics?.performanceHistory || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#94A3B8" />
            <YAxis stroke="#94A3B8" />
            <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }} />
            <Line type="monotone" dataKey="accuracy" stroke="#3B82F6" strokeWidth={3} />
            <Line type="monotone" dataKey="precision" stroke="#10B981" strokeWidth={3} />
            <Line type="monotone" dataKey="recall" stroke="#F59E0B" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Available Models */}
      <motion.div
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">Available ML Models</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {models.map((model, index) => (
            <motion.div
              key={model.id}
              className="bg-[#0F172A] p-4 rounded-xl border border-[#334155] hover:border-[#3B82F6] transition-colors cursor-pointer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedModel(model)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-[#F1F5F9]">{model.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  model.status === 'deployed' ? 'bg-[#064E3B] text-[#10B981]' :
                  model.status === 'training' ? 'bg-[#78350F] text-[#F59E0B]' :
                  'bg-[#334155] text-[#94A3B8]'
                }`}>
                  {model.status}
                </span>
              </div>
              <p className="text-sm text-[#94A3B8] mb-3">{model.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div>
                  <span className="text-[#64748B]">Accuracy:</span>
                  <span className="text-[#F1F5F9] ml-1">{(model.accuracy * 100).toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-[#64748B]">Version:</span>
                  <span className="text-[#F1F5F9] ml-1">{model.version}</span>
                </div>
                <div>
                  <span className="text-[#64748B]">Last Trained:</span>
                  <span className="text-[#F1F5F9] ml-1">{new Date(model.lastTrained).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-[#64748B]">Predictions:</span>
                  <span className="text-[#F1F5F9] ml-1">{model.predictions.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <ButtonRipple
                  onClick={(e) => { e.stopPropagation(); trainModel(model.id); }}
                  className="flex-1 px-3 py-1 bg-[#3B82F6] text-white rounded-lg text-sm"
                  disabled={training || model.status === 'training'}
                >
                  {model.status === 'training' ? '⏳ Training...' : '🔄 Retrain'}
                </ButtonRipple>
                {model.status !== 'deployed' && (
                  <ButtonRipple
                    onClick={(e) => { e.stopPropagation(); deployModel(model.id); }}
                    className="flex-1 px-3 py-1 bg-[#10B981] text-white rounded-lg text-sm"
                  >
                    🚀 Deploy
                  </ButtonRipple>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Model Details */}
      {selectedModel && (
        <motion.div
          className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#F1F5F9]">Model Details: {selectedModel.name}</h3>
            <button onClick={() => setSelectedModel(null)} className="text-[#94A3B8] hover:text-[#F1F5F9]">✕</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#0F172A] p-3 rounded-lg">
              <p className="text-xs text-[#64748B] mb-1">Precision</p>
              <p className="text-xl font-bold text-[#F1F5F9]">{(selectedModel.precision * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-[#0F172A] p-3 rounded-lg">
              <p className="text-xs text-[#64748B] mb-1">Recall</p>
              <p className="text-xl font-bold text-[#F1F5F9]">{(selectedModel.recall * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-[#0F172A] p-3 rounded-lg">
              <p className="text-xs text-[#64748B] mb-1">F1 Score</p>
              <p className="text-xl font-bold text-[#F1F5F9]">{(selectedModel.f1Score * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-[#0F172A] p-3 rounded-lg">
              <p className="text-xs text-[#64748B] mb-1">Training Time</p>
              <p className="text-xl font-bold text-[#F1F5F9]">{selectedModel.trainingTime}min</p>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-[#F1F5F9] mb-2">Features Used:</h4>
            <div className="flex flex-wrap gap-2">
              {selectedModel.features.map((feature: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-[#0F172A] rounded-full text-xs text-[#94A3B8]">
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Training Configuration */}
      <motion.div
        className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4">⚙️ Training Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-[#94A3B8] mb-2">Learning Rate</label>
            <input type="number" step="0.001" defaultValue="0.001" className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]" />
          </div>
          <div>
            <label className="block text-sm text-[#94A3B8] mb-2">Batch Size</label>
            <input type="number" defaultValue="32" className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]" />
          </div>
          <div>
            <label className="block text-sm text-[#94A3B8] mb-2">Epochs</label>
            <input type="number" defaultValue="100" className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]" />
          </div>
          <div>
            <label className="block text-sm text-[#94A3B8] mb-2">Validation Split</label>
            <input type="number" step="0.1" defaultValue="0.2" className="w-full px-4 py-2 bg-[#0F172A] border border-[#334155] rounded-xl text-[#F1F5F9]" />
          </div>
        </div>
        <ButtonRipple className="mt-4 px-6 py-2 bg-[#3B82F6] text-white rounded-xl">
          💾 Save Configuration
        </ButtonRipple>
      </motion.div>
    </div>
  );
}
