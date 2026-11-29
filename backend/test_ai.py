import json
from app import create_app

app = create_app()
with app.test_client() as client:
    payload = {
        "message": "Hello, what is Section 80G?",
        "sessionToken": "test123",
        "memberEmail": ""
    }
    resp = client.post('/api/ai/chat', json=payload)
    print('Status:', resp.status_code)
    try:
        data = json.loads(resp.get_data(as_text=True))
        print('Response JSON:', json.dumps(data, indent=2))
    except Exception:
        print('Raw response:', resp.get_data(as_text=True))
