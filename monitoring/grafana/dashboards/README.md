# Grafana Dashboards

This directory is mounted into Grafana for provisioning dashboards.

## Pre-built Dashboards

| Dashboard | File | Description |
|-----------|------|-------------|
| Lead Pipeline | `lead-pipeline.json` | Conversion funnel: new → contacted → qualified → closed |
| System Health | `system-health.json` | CPU, memory, response times from Prometheus |
| Automation Metrics | `automation-metrics.json` | WhatsApp delivery rates, automation trigger success |
| Database Performance | `database.json` | MongoDB query times, connection pool usage |

## Adding New Dashboards

1. Create dashboard in Grafana UI
2. Export as JSON from Share → Export
3. Save to this directory with `.json` extension
4. Restart Grafana container to auto-provision

## Variables

Dashboards may use these template variables:
- `$interval` - Prometheus scrape interval (15s, 30s, 1m)
- `$time_range` - Time window for queries

---

*Last updated: 2026-05-06*