const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Admin-only middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

router.use(protect);

// Mock ML models data (in production, connect to actual ML service)
const mlModels = [
  {
    id: 'lead-scoring-v2',
    name: 'Lead Scoring Model',
    description: 'Predicts lead conversion probability',
    version: 'v2.1',
    status: 'deployed',
    accuracy: 0.89,
    precision: 0.87,
    recall: 0.91,
    f1Score: 0.89,
    lastTrained: new Date('2024-01-15'),
    predictions: 15420,
    trainingTime: 45,
    features: ['engagement_score', 'company_size', 'industry', 'budget', 'timeline'],
  },
  {
    id: 'churn-prediction-v1',
    name: 'Churn Prediction Model',
    description: 'Identifies users at risk of churning',
    version: 'v1.3',
    status: 'deployed',
    accuracy: 0.85,
    precision: 0.83,
    recall: 0.88,
    f1Score: 0.85,
    lastTrained: new Date('2024-01-10'),
    predictions: 8920,
    trainingTime: 38,
    features: ['login_frequency', 'feature_usage', 'support_tickets', 'plan_type'],
  },
  {
    id: 'sentiment-analysis-v1',
    name: 'Sentiment Analysis',
    description: 'Analyzes conversation sentiment',
    version: 'v1.0',
    status: 'training',
    accuracy: 0.82,
    precision: 0.80,
    recall: 0.84,
    f1Score: 0.82,
    lastTrained: new Date('2024-01-05'),
    predictions: 25100,
    trainingTime: 52,
    features: ['text_content', 'response_time', 'emoji_usage', 'word_count'],
  },
];

// Get all ML models (Admin only)
router.get('/models', adminOnly, async (req, res) => {
  try {
    res.json({ success: true, models: mlModels });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get ML metrics (Admin only)
router.get('/metrics', adminOnly, async (req, res) => {
  try {
    const metrics = {
      accuracy: 0.87,
      predictionsToday: 1250,
      avgResponseTime: 120,
      trainingJobs: 2,
      performanceHistory: [
        { date: 'Jan 1', accuracy: 0.82, precision: 0.80, recall: 0.84 },
        { date: 'Jan 5', accuracy: 0.84, precision: 0.82, recall: 0.86 },
        { date: 'Jan 10', accuracy: 0.85, precision: 0.83, recall: 0.87 },
        { date: 'Jan 15', accuracy: 0.87, precision: 0.85, recall: 0.89 },
        { date: 'Jan 20', accuracy: 0.89, precision: 0.87, recall: 0.91 },
      ],
    };
    res.json({ success: true, metrics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Train ML model (Admin only)
router.post('/train/:modelId', adminOnly, async (req, res) => {
  try {
    const { modelId } = req.params;
    const model = mlModels.find(m => m.id === modelId);
    
    if (!model) {
      return res.status(404).json({ success: false, message: 'Model not found' });
    }

    // In production, trigger actual ML training job
    model.status = 'training';
    
    // Simulate training completion after delay
    setTimeout(() => {
      model.status = 'trained';
      model.lastTrained = new Date();
      model.accuracy = Math.min(0.95, model.accuracy + 0.02);
    }, 5000);

    res.json({ 
      success: true, 
      message: 'Training started',
      jobId: `job-${Date.now()}`,
      estimatedTime: '5 minutes',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Deploy ML model (Admin only)
router.post('/deploy/:modelId', adminOnly, async (req, res) => {
  try {
    const { modelId } = req.params;
    const model = mlModels.find(m => m.id === modelId);
    
    if (!model) {
      return res.status(404).json({ success: false, message: 'Model not found' });
    }

    if (model.status === 'training') {
      return res.status(400).json({ success: false, message: 'Cannot deploy model while training' });
    }

    model.status = 'deployed';
    
    res.json({ 
      success: true, 
      message: 'Model deployed successfully',
      endpoint: `/api/ml/predict/${modelId}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Make prediction (User can access deployed models)
router.post('/predict/:modelId', async (req, res) => {
  try {
    const { modelId } = req.params;
    const { features } = req.body;
    const model = mlModels.find(m => m.id === modelId);
    
    if (!model || model.status !== 'deployed') {
      return res.status(404).json({ success: false, message: 'Model not available' });
    }

    // Mock prediction (in production, call actual ML service)
    const prediction = {
      modelId,
      modelName: model.name,
      prediction: Math.random() > 0.5 ? 'positive' : 'negative',
      confidence: (0.7 + Math.random() * 0.3).toFixed(2),
      features: features,
      timestamp: new Date(),
    };

    res.json({ success: true, prediction });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get model performance (Admin only)
router.get('/performance/:modelId', adminOnly, async (req, res) => {
  try {
    const { modelId } = req.params;
    const model = mlModels.find(m => m.id === modelId);
    
    if (!model) {
      return res.status(404).json({ success: false, message: 'Model not found' });
    }

    const performance = {
      modelId,
      accuracy: model.accuracy,
      precision: model.precision,
      recall: model.recall,
      f1Score: model.f1Score,
      confusionMatrix: {
        truePositive: 850,
        trueNegative: 920,
        falsePositive: 80,
        falseNegative: 50,
      },
      rocAuc: 0.92,
      featureImportance: model.features.map((f, i) => ({
        feature: f,
        importance: (Math.random() * 0.3 + 0.1).toFixed(3),
      })),
    };

    res.json({ success: true, performance });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
