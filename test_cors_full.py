import sys, os
# Add backend directory to Python path
backend_path = r'C:/Users/HP.MLT/Desktop/KarunamFoundation/backend'
sys.path.insert(0, backend_path)

from app import create_app

app = create_app()
client = app.test_client()
origin = 'https://softwareengineering-project.onrender.com'
endpoints = ['/api/ai/suggestions','/api/impact-metrics','/api/campaigns','/api/ai/chat']
for ep in endpoints:
    resp = client.options(ep, headers={'Origin': origin})
    print(ep, resp.status_code, resp.headers.get('Access-Control-Allow-Origin'))
