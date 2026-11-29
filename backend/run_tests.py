import json
from app import create_app

app = create_app()
client = app.test_client()

cases = [
    {"name": "Normal input", "payload": {"message": "What is Section 80G tax exemption?", "sessionToken": "sess1", "memberEmail": ""}},
    {"name": "Different question 1", "payload": {"message": "How can I volunteer in Kanpur?", "sessionToken": "sess2", "memberEmail": ""}},
    {"name": "Different question 2", "payload": {"message": "Tell me a joke.", "sessionToken": "sess3", "memberEmail": ""}},
    {"name": "Long input", "payload": {"message": "" + "Lorem ipsum " * 200, "sessionToken": "sess4", "memberEmail": ""}},
    {"name": "Empty input", "payload": {"message": "", "sessionToken": "sess5", "memberEmail": ""}},
    {"name": "Invalid input", "payload": {"message": "@@@ ### $$$", "sessionToken": "sess6", "memberEmail": ""}},
    {"name": "Repeated requests", "payload": {"message": "What is Section 80G tax exemption?", "sessionToken": "sess7", "memberEmail": ""}},
]

results = []
for case in cases:
    resp = client.post('/api/ai/chat', json=case['payload'])
    try:
        data = json.loads(resp.get_data(as_text=True))
    except Exception:
        data = resp.get_data(as_text=True)
    results.append({"case": case['name'], "status": resp.status_code, "response": data})

print(json.dumps(results, indent=2))
