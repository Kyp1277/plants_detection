const API_BASE_URL = "https://kypli-plant-disease-api.hf.space";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const plantNames = {
  Apple: "Apel",
  Blueberry: "Bluberi",
  "Cherry_(including_sour)": "Ceri",
  "Corn_(maize)": "Jagung",
  Grape: "Anggur",
  Orange: "Jeruk",
  Peach: "Persik",
  "Pepper,_bell": "Paprika",
  Potato: "Kentang",
  Raspberry: "Raspberi",
  Soybean: "Kedelai",
  Squash: "Labu",
  Strawberry: "Stroberi",
  Tomato: "Tomat",
};

const diseaseNames = {
  healthy: "Sehat",
  Apple_scab: "Kudis apel",
  Black_rot: "Busuk hitam",
  Cedar_apple_rust: "Karat cedar-apel",
  Powdery_mildew: "Embun tepung",
  "Cercospora_leaf_spot Gray_leaf_spot": "Bercak daun Cercospora",
  Common_rust_: "Karat daun umum",
  Northern_Leaf_Blight: "Hawar daun utara",
  "Esca_(Black_Measles)": "Esca (black measles)",
  "Leaf_blight_(Isariopsis_Leaf_Spot)": "Hawar daun Isariopsis",
  "Haunglongbing_(Citrus_greening)": "Citrus greening (HLB)",
  Bacterial_spot: "Bercak bakteri",
  Early_blight: "Hawar awal",
  Late_blight: "Hawar akhir",
  Leaf_scorch: "Daun terbakar",
  Leaf_Mold: "Kapang daun",
  Septoria_leaf_spot: "Bercak daun Septoria",
  "Spider_mites Two-spotted_spider_mite": "Tungau laba-laba berbintik dua",
  Target_Spot: "Bercak target",
  Tomato_Yellow_Leaf_Curl_Virus: "Virus keriting daun kuning",
  Tomato_mosaic_virus: "Virus mosaik tomat",
};

const elements = {
  serviceStatus: document.querySelector("#serviceStatus"),
  statusText: document.querySelector("#statusText"),
  fileInput: document.querySelector("#fileInput"),
  browseButton: document.querySelector("#browseButton"),
  dropzone: document.querySelector("#dropzone"),
  dropTitle: document.querySelector("#dropTitle"),
  dropHint: document.querySelector("#dropHint"),
  imageStage: document.querySelector("#imageStage"),
  stageImage: document.querySelector("#stageImage"),
  imageLabel: document.querySelector("#imageLabel span"),
  resultHeading: document.querySelector("#resultHeading"),
  resetButton: document.querySelector("#resetButton"),
  retryButton: document.querySelector("#retryButton"),
  idleView: document.querySelector("#idleView"),
  loadingView: document.querySelector("#loadingView"),
  errorView: document.querySelector("#errorView"),
  errorMessage: document.querySelector("#errorMessage"),
  successView: document.querySelector("#successView"),
  confidenceRing: document.querySelector("#confidenceRing"),
  confidenceValue: document.querySelector("#confidenceValue"),
  healthBadge: document.querySelector("#healthBadge"),
  plantName: document.querySelector("#plantName"),
  diseaseName: document.querySelector("#diseaseName"),
  predictionList: document.querySelector("#predictionList"),
};

let selectedFile = null;
let previewUrl = null;

function setState(state) {
  elements.idleView.hidden = state !== "idle";
  elements.loadingView.hidden = state !== "loading";
  elements.errorView.hidden = state !== "error";
  elements.successView.hidden = state !== "success";
  elements.resetButton.hidden = state === "idle";

  const headings = {
    idle: "Menunggu gambar",
    loading: "Menganalisis gambar",
    error: "Analisis terhenti",
    success: "Kondisi teridentifikasi",
  };
  elements.resultHeading.textContent = headings[state];
}

function formatPrediction(label) {
  const [plantCode = "Tanaman", diseaseCode = "Tidak diketahui"] = label.split("___");
  return {
    plant: plantNames[plantCode] || plantCode.replaceAll("_", " "),
    disease: diseaseNames[diseaseCode] || diseaseCode.replaceAll("_", " "),
    healthy: diseaseCode === "healthy",
  };
}

function formatPercent(value) {
  return `${(value * 100).toFixed(value >= 0.1 ? 1 : 2)}%`;
}

function validateFile(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Format file harus JPEG, PNG, atau WebP.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar melebihi batas 10 MB.");
  }
}

function showPreview(file) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  elements.stageImage.src = previewUrl;
  elements.stageImage.alt = `Pratinjau ${file.name}`;
  elements.imageStage.classList.add("has-preview");
  elements.imageLabel.textContent = "Gambar siap dianalisis";
  elements.dropTitle.textContent = file.name;
  elements.dropHint.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB · klik untuk mengganti`;
}

async function analyzeFile(file) {
  setState("loading");
  const payload = new FormData();
  payload.append("file", file);

  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      body: payload,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || `Layanan mengembalikan status ${response.status}.`);
    }

    renderResult(data);
  } catch (error) {
    elements.errorMessage.textContent =
      error instanceof TypeError
        ? "Backend belum aktif atau koneksi internet terputus."
        : error.message;
    setState("error");
  }
}

function renderResult(data) {
  const primary = data.prediction;
  const diagnosis = formatPrediction(primary.label);
  const confidence = Math.max(0, Math.min(1, primary.confidence));

  elements.confidenceValue.textContent = formatPercent(confidence);
  elements.confidenceRing.style.background =
    `conic-gradient(var(--leaf) ${confidence * 360}deg, #e4e9e4 0deg)`;
  elements.plantName.textContent = diagnosis.plant;
  elements.diseaseName.textContent = diagnosis.disease;
  elements.healthBadge.textContent = diagnosis.healthy ? "Sehat" : "Terdeteksi";
  elements.healthBadge.classList.toggle("healthy", diagnosis.healthy);

  elements.predictionList.replaceChildren(
    ...data.top_predictions.map((prediction) => {
      const item = document.createElement("li");
      const formatted = formatPrediction(prediction.label);
      const percentage = Math.max(0, Math.min(100, prediction.confidence * 100));

      item.innerHTML = `
        <div class="prediction-meta">
          <span>${formatted.plant} · ${formatted.disease}</span>
          <strong>${formatPercent(prediction.confidence)}</strong>
        </div>
        <div class="bar-track" aria-hidden="true">
          <div class="bar-fill" style="width: ${percentage}%"></div>
        </div>
      `;
      return item;
    }),
  );

  setState("success");
}

async function handleFile(file) {
  try {
    validateFile(file);
    selectedFile = file;
    showPreview(file);
    await analyzeFile(file);
  } catch (error) {
    elements.errorMessage.textContent = error.message;
    setState("error");
  }
}

function resetApp() {
  selectedFile = null;
  elements.fileInput.value = "";
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  elements.stageImage.src = "assets/leaf-diagnosis-workbench.png";
  elements.stageImage.alt = "Kumpulan daun tanaman untuk pemeriksaan penyakit";
  elements.imageStage.classList.remove("has-preview");
  elements.imageLabel.textContent = "Area pemeriksaan";
  elements.dropTitle.textContent = "Pilih gambar daun";
  elements.dropHint.textContent = "JPEG, PNG, atau WebP · maksimal 10 MB";
  setState("idle");
}

async function checkService() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error();
    elements.serviceStatus.className = "service-status online";
    elements.statusText.textContent = "Layanan aktif";
  } catch {
    elements.serviceStatus.className = "service-status offline";
    elements.statusText.textContent = "Layanan offline";
  }
}

elements.browseButton.addEventListener("click", (event) => {
  event.stopPropagation();
  elements.fileInput.click();
});

elements.dropzone.addEventListener("click", () => elements.fileInput.click());
elements.dropzone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    elements.fileInput.click();
  }
});

elements.fileInput.addEventListener("change", () => {
  const [file] = elements.fileInput.files;
  if (file) handleFile(file);
});

["dragenter", "dragover"].forEach((eventName) => {
  elements.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropzone.classList.add("is-dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  elements.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropzone.classList.remove("is-dragging");
  });
});

elements.dropzone.addEventListener("drop", (event) => {
  const [file] = event.dataTransfer.files;
  if (file) handleFile(file);
});

elements.resetButton.addEventListener("click", resetApp);
elements.retryButton.addEventListener("click", () => {
  if (selectedFile) analyzeFile(selectedFile);
});

window.addEventListener("beforeunload", () => {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
});

lucide.createIcons();
setState("idle");
checkService();
