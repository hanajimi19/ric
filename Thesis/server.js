const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const os = require('os');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static frontend files from project root
app.use(express.static(path.join(__dirname)));

const upload = multer({ storage: multer.memoryStorage() });

const recommendations = {
  'Brown Spot': 'Remove affected leaves, improve drainage, and apply appropriate fungicide as recommended by local extension services.',
  'Blast': 'Remove infected plants, rotate crops, and apply recommended fungicides; ensure proper spacing and avoid nitrogen over-application.',
  'Bacterial Leaf Blight': 'Use certified disease-free seeds, maintain field sanitation, and consult extension services for bactericides and resistant varieties.',
  'Healthy': 'No action needed. Continue regular monitoring and good crop management practices.'
};

app.post('/predict', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded. Use form field name "image".' });
  }

  // NOTE: This is a stubbed response. Replace this block with a real ML model inference.
  const diseases = Object.keys(recommendations);
  const disease = diseases[Math.floor(Math.random() * diseases.length)];
  const confidence = (Math.random() * 0.25 + 0.75).toFixed(2); // 0.75 - 1.00

  return res.json({
    disease,
    confidence: `${(confidence * 100).toFixed(1)}%`,
    recommendation: recommendations[disease]
  });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`- Access from network: http://${net.address}:${PORT}`);
      }
    }
  }
});
