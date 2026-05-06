# Maintenance Scripts

Scripts for production operations and maintenance.

## backup.sh

MongoDB and system backup script.

### Usage
```bash
# Run manually
docker exec -it ai-revenue-engine_backend_1 bash /scripts/backup.sh

# Or via cron in container
# Add to crontab: 0 2 * * * /scripts/backup.sh
```

### Output
- Creates timestamped marker files in `/backups/`
- In production, integrates with `mongodump` for actual DB dumps

### Production Setup
```bash
# Add cron job to backend container
docker exec backend sh -c "echo '0 2 * * * /scripts/backup.sh' | crontab -"
```

---

*Last updated: 2026-05-06*