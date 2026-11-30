import os, sys
sys.path.insert(0, os.path.abspath('.'))
from app import create_app
app = create_app()
print('CORS_ORIGINS config:', app.config['CORS_ORIGINS'], type(app.config['CORS_ORIGINS']))
client = app.test_client()
origin = 'https://softwareengineering-project.onrender.com'
for ep in ['/api/ai/suggestions','/api/impact-metrics','/api/campaigns','/api/ai/chat']:
    resp = client.options(ep, headers={'Origin': origin})
    print('OPTIONS', ep, resp.status_code, resp.headers.get('Access-Control-Allow-Origin'))
    resp2 = client.get(ep, headers={'Origin': origin})
    print('GET', ep, resp2.status_code, resp2.headers.get('Access-Control-Allow-Origin'))
