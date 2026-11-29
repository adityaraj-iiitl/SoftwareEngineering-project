import json
from app import create_app

app = create_app()
client = app.test_client()
payload = {
    "message": "Tell me a joke.",
    "sessionToken": "joke1",
    "memberEmail": ""
}
resp = client.post('/api/ai/chat', json=payload)
print('Status:', resp.status_code)
print('Response:', resp.get_data(as_text=True))
