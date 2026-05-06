# Grafana Datasources

This directory is mounted into Grafana for provisioning datasources.

## Provisioned Datasources

### Prometheus
```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

### Elasticsearch (Logs)
```yaml
  - name: Elasticsearch
    type: elasticsearch
    url: http://elasticsearch:9200
    database: "[logs-]YYYY.MM.DD"
    jsonData:
      esVersion: 8
      timeFieldName: "@timestamp"
```

## Adding Production Datasources

1. Copy `datasource-production.yaml` to this directory
2. Update URLs to match your production endpoints
3. Restart Grafana container

## Required Environment Variables

| Variable | Description |
|----------|-------------|
| `PROMETHEUS_URL` | Prometheus endpoint (default: http://prometheus:9090) |
| `ELASTICSEARCH_URL` | Elasticsearch endpoint for logs |

---

*Last updated: 2026-05-06*