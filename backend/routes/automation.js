/**
 * Real Estate Automation Routes
 * POST /api/automation/trigger/:leadId
 * GET  /api/automation/status
 * POST /api/automation/stop
 * GET  /api/automation/templates
 */

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// These will be initialized in server.js and attached
let automationService;

/**
 * Initialize service (called from server.js)
 */
router.initService = (service) => {
  automationService = service;
};

/**
 * POST /api/automation/trigger/:leadId
 * Manually trigger automation for a specific lead
 */
router.post('/trigger/:leadId', protect, async (req, res) => {
  try {
    const { leadId } = req.params;
    const { templateId } = req.body;

    if (!automationService) {
      return res.status(503).json({ error: 'Automation service not initialized' });
    }

    await automationService.triggerForLead(leadId, templateId);
    
    res.json({
      success: true,
      message: `Automation triggered for lead ${leadId}`,
      template: templateId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/automation/status
 * Get automation service status
 */
router.get('/status', protect, (req, res) => {
  res.json({
    running: automationService?.isRunning,
    templatesCount: automationService?.templates ? Object.keys(automationService.templates).length : 0,
    uptime: process.uptime()
  });
});

/**
 * POST /api/automation/stop
 * Stop automation scheduler (for admin/debug)
 */
router.post('/stop', protect, authorize('admin'), (req, res) => {
  if (automationService) {
    automationService.stop();
    res.json({ success: true, message: 'Automation stopped' });
  } else {
    res.status(503).json({ error: 'Service not available' });
  }
});

/**
 * GET /api/automation/templates
 * List all available automation templates
 */
router.get('/templates', protect, (req, res) => {
  if (!automationService?.templates) {
    return res.status(503).json({ error: 'Service not initialized' });
  }

  const templates = Object.values(automationService.templates).map(t => ({
    id: t.id,
    trigger: t.trigger,
    channel: t.channel,
    delay: t.delay,
    variables: t.variables
  }));

  res.json({ templates });
});

/**
 * POST /api/automation/simulate/:leadId
 * Simulate automation without actually sending messages (for testing)
 */
router.post('/simulate/:leadId', protect, async (req, res) => {
  try {
    const Lead = require('../models/Lead');
    const lead = await Lead.findById(req.params.leadId);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Pick next template
    const template = automationService?.selectTemplate(lead);
    if (!template) {
      return res.json({ message: 'No automation due for this lead right now' });
    }

    // Render but don't send
    const message = automationService.renderTemplate(template.template, lead);

    res.json({
      success: true,
      template: template.id,
      channel: template.channel,
      renderedMessage: message,
      leadStatus: lead.status,
      note: 'Message rendered but NOT sent (simulation mode)'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
