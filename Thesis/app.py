from flask import Flask, request, jsonify, send_from_directory
try:
    from flask_cors import CORS
except Exception:
    # Provide a no-op fallback so the app still runs when flask-cors
    # is not installed. Install `flask-cors` for full CORS support.
    def CORS(app, **kwargs):
        return app
import random
import os
import socket
import logging
import time
import base64
import io

logging.basicConfig(level=logging.INFO)

app = Flask(__name__, static_folder='.')
CORS(app)

# Record process start time for uptime reporting
START_TIME = time.time()

RECOMMENDATIONS = {
    'Brown Spot': 'Remove affected leaves, improve drainage, and apply appropriate fungicide as recommended by local extension services.',
    'Blast': 'Remove infected plants, rotate crops, and apply recommended fungicides; ensure proper spacing and avoid nitrogen over-application.',
    'Bacterial Leaf Blight': 'Use certified disease-free seeds, maintain field sanitation, and consult extension services for bactericides and resistant varieties.',
    'Healthy': 'No action needed. Continue regular monitoring and good crop management practices.'
}


@app.route('/')
def index():
    return send_from_directory('.', 'index.html')


@app.route('/<path:filename>')
def static_files(filename):
    # Serve CSS/JS and other static assets from project root
    return send_from_directory('.', filename)


@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Accept either multipart/form-data ('image' file) or JSON with 'image_base64'
        image_bytes = None

        if request.files and 'image' in request.files:
            file = request.files['image']
            image_bytes = file.read()
            logging.info('Received image via multipart/form-data: %s bytes', len(image_bytes))
        else:
            data = request.get_json(silent=True) or {}
            image_b64 = data.get('image_base64')
            if image_b64:
                try:
                    image_bytes = base64.b64decode(image_b64)
                    logging.info('Received image via JSON base64: %s bytes', len(image_bytes))
                except Exception:
                    return jsonify({'error': 'Invalid base64 image data.'}), 400

        if not image_bytes:
            return jsonify({'error': 'No image provided. Send multipart file "image" or JSON field "image_base64".'}), 400

        # Keep a stubbed response for now. Replace with real ML inference later.
        disease = random.choice(list(RECOMMENDATIONS.keys()))
        confidence = round(random.uniform(0.75, 0.99), 2)
        return jsonify({
            'disease': disease,
            'confidence': f"{confidence * 100:.1f}%",
            'recommendation': RECOMMENDATIONS[disease]
        })
    except Exception as e:
        logging.exception('Error in /predict')
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/status', methods=['GET'])
def status():
    uptime = time.time() - START_TIME
    return jsonify({'status': 'ok', 'uptime_seconds': round(uptime, 1)}), 200


@app.route('/api/spec', methods=['GET'])
def api_spec():
    """Return a minimal machine-readable spec describing the available endpoints."""
    spec = {
        'endpoints': {
            '/predict': {
                'methods': ['POST'],
                'description': 'Upload an image (multipart form "image") or send JSON with "image_base64". Returns disease, confidence, recommendation.'
            },
            '/api/status': {'methods': ['GET'], 'description': 'Service health and uptime_seconds.'},
            '/': {'methods': ['GET'], 'description': 'Serve frontend index.html'}
        }
    }
    return jsonify(spec), 200


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        # Best-effort fallback
        return '127.0.0.1'


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    local_ip = get_local_ip()
    print(f"Starting Flask app on http://{host}:{port}")
    if host == '0.0.0.0':
        print(f"- Access from network: http://{local_ip}:{port}")
    else:
        print(f"- Access at: http://{host}:{port}")
    # Use threaded server for light concurrent requests
    app.run(host=host, port=port, threaded=True)
