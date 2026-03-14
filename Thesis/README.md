# Rice Disease Detection — Backend Stub

This repository contains a small frontend and a minimal Express backend stub for the Rice Disease Detection project.

Quick start

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. Open the app in a browser:

http://localhost:5000/

The backend exposes a mocked POST `/predict` endpoint that accepts `multipart/form-data` with a field named `image` and returns a JSON response with `disease`, `confidence`, and `recommendation` fields. Replace the stubbed inference in `server.js` with a real model as needed.

Access from other devices on the same network
--------------------------------------------

- Ensure the server is started on the host machine (see step 2). The server binds to `0.0.0.0` by default so it will accept connections from the LAN.
- Find your machine IP (Windows: `ipconfig`, Linux/macOS: `ifconfig` or `ip addr`).
- If your machine IP is `192.168.1.10` and the server runs on port `5000`, open the app from another device at:

	http://192.168.1.10:5000/

- Windows firewall: run `allow_port_5000.ps1` as Administrator to open port 5000 for inbound TCP connections:

```powershell
# Run PowerShell as Administrator
.\allow_port_5000.ps1
```

Alternative: run the Flask backend
----------------------------------

If you prefer the Python Flask backend (`app.py`):

1. Create a virtualenv and install requirements:

```bash
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

2. Start the Flask app:

```bash
python app.py
```

Then access from another device using your host IP as shown above.

Flask API usage
---------------

Multipart upload (file field `image`):

```bash
curl -F "image=@path/to/photo.jpg" http://localhost:5000/predict
```

JSON base64 upload (field `image_base64`):

```bash
curl -H "Content-Type: application/json" -d '{"image_base64":"<BASE64_DATA>"}' http://localhost:5000/predict
```

Check service health:

```bash
curl http://localhost:5000/api/status
```

Minimal machine-readable spec is available at `/api/spec`.
