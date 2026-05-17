#!/bin/bash
# AI Ecosystem Daily Updater
# Run: npx tsx scripts/daily-update.ts
# Schedule: Run via cron job at 8:00 AM daily

cd /root/.hermes/ai-ecosystem/projects/ai-ecosystem

echo "=========================================="
echo "  AI Ecosystem Daily Updater"
echo "  Started at $(date)"
echo "=========================================="

# Run the updater script
npx tsx scripts/daily-update.ts

echo "=========================================="
echo "  Update completed at $(date)"
echo "=========================================="