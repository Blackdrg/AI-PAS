# Logstash Pipelines

This directory is mounted into Logstash for log processing configuration.

## Active Pipelines

| Pipeline | File | Description |
|----------|------|-------------|
| Backend Logs | `backend.conf` | Process backend application logs → Elasticsearch |
| Nginx Access | `nginx-access.conf` | Parse nginx access logs for analytics |
| Error Alerts | `errors.conf` | Filter error-level logs for alerting |

## Pipeline Configuration Template

```conf
input {
  file {
    path => "/var/log/backend/*.log"
    start_position => "beginning"
    sincedb_path => "/dev/null"
  }
}

filter {
  json { source => "message" }
  date { match => [ "timestamp", "ISO8601" ] }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "backend-logs-%{+YYYY.MM.dd}"
  }
}
```

## Log Format

Backend logs use JSON format:
```json
{
  "timestamp": "2026-05-06T14:30:00Z",
  "level": "info",
  "message": "Lead created",
  "leadId": "leads_xyz",
  "userId": "users_abc"
}
```

---

*Last updated: 2026-05-06*