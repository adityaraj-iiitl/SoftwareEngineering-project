import os
import sys
sys.path.append('backend')
from app import create_app
app = create_app()
client = app.test_client()
origin = 'https://softwareengineering-project.onrender.com'
endpoints = ['/api/ai/suggestions','/api/impact-metrics','/api/campaigns','/api/ai/chat']
for ep in endpoints:
    resp = client.options(ep, headers={'Origin': origin})
    print(ep, resp.status_code, resp.headers.get('Access-Control-Allow-Origin'))
