function previewImage() {
  const fileInput = document.getElementById("imageUpload");
  const previewImage = document.getElementById("previewImage");
  const previewText = document.getElementById("previewText");
  const imageBox = document.getElementById("imageBox");
  const detectBtn = document.getElementById("detectBtn");

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      previewImage.src = e.target.result;
      previewImage.alt = file.name || 'Uploaded rice leaf image';
      previewImage.style.display = "block";
      previewText.style.display = "none";
      imageBox.classList.add("has-image");
      if (detectBtn) detectBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  } else {
    previewImage.src = '';
    previewImage.style.display = 'none';
    previewText.style.display = 'block';
    imageBox.classList.remove('has-image');
    if (detectBtn) detectBtn.disabled = true;
  }
}

// Settings UI: save/load API host
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('apiHost');
  const btn = document.getElementById('saveHost');
  const detectBtn = document.getElementById('detectBtn');
  if (detectBtn) detectBtn.disabled = true;
  if (!input || !btn) return;
  input.value = localStorage.getItem('apiHost') || '';
  btn.addEventListener('click', () => {
    const val = input.value.trim();
    if (val) localStorage.setItem('apiHost', val);
    else localStorage.removeItem('apiHost');
    alert('Backend host saved.');
  });
});

async function detectDisease() {
  const fileInput = document.getElementById("imageUpload");
  const detectBtn = document.getElementById("detectBtn");
  const loading = document.getElementById("loading");

  if (!fileInput.files || !fileInput.files[0]) {
    alert("Please upload an image first.");
    return;
  }

  // Show loading
  detectBtn.disabled = true;
  detectBtn.textContent = "Analyzing...";
  loading.style.display = "block";

  const formData = new FormData();
  formData.append("image", fileInput.files[0]);

  const savedHost = localStorage.getItem('apiHost') || '';
  const API_URL = savedHost ? savedHost.replace(/\/$/, '') + '/predict' : ((location.protocol === 'file:') ? 'http://localhost:5000/predict' : '/predict');

  try {
    const resp = await fetch(API_URL, { method: 'POST', body: formData });
    if (!resp.ok) throw new Error(`Server returned ${resp.status}`);
    const data = await resp.json();
    document.getElementById("disease").textContent = data.disease || '—';
    document.getElementById("confidence").textContent = data.confidence || '—';
    document.getElementById("recommendation").textContent = data.recommendation || '—';
  } catch (err) {
    console.error('Detect error', err);
    const hostHint = savedHost || (location.protocol === 'file:' ? 'http://localhost:5000' : location.origin);
    alert(`Detection failed. Ensure the backend is running and accessible at ${hostHint}`);
  } finally {
    detectBtn.disabled = false;
    detectBtn.textContent = "Detect Disease";
    loading.style.display = "none";
  }
}

