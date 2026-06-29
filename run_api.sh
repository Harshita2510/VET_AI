#!/bin/zsh
set -e

cd /Users/harshitabalchandani/projects/VET_AI_Final
PORT="${PORT:-8080}" ./vetai-env/bin/python api.py
