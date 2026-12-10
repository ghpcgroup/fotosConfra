import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, limit, deleteDoc, doc, where, getDocs } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBIx6rNHweMMCXEjcdNujfpmocEtr4YIro",
  authDomain: "fotosconfra-bc3dc.firebaseapp.com",
  projectId: "fotosconfra-bc3dc",
  storageBucket: "fotosconfra-bc3dc.firebasestorage.app",
  messagingSenderId: "848263858145",
  appId: "1:848263858145:web:073a0e4d4d016baff7b4a0"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- SENHA DA ÁREA DA GERÊNCIA ---
// Altere a senha abaixo para a senha/PIN de sua preferência
const SENHA_GERENCIA = "ghpc2026";
const MANAGER_SESSION_KEY = "fotosConfra_managerUnlocked";

// --- DESAFIOS OFICIAIS E PONTUAÇÃO (TOTAL: 100 PONTOS) ---
const DESAFIOS_OFICIAIS = [
    { id: '01', numero: '01', titulo: 'Tire uma foto com a pessoa mais divertida do seu setor.', pontos: 10, oficial: true },
    { id: '02', numero: '02', titulo: 'Tire uma foto com alguém usando a mesma cor de roupa que você.', pontos: 10, oficial: true },
    { id: '03', numero: '03', titulo: 'Tire uma foto com quem mais te dá trabalho no setor.', pontos: 10, oficial: true },
    { id: '04', numero: '04', titulo: 'Tire uma foto com quem sempre topa tomar um café.', pontos: 5, oficial: true },
    { id: '05', numero: '05', titulo: 'Tire uma foto com seu parceiro de almoço.', pontos: 5, oficial: true },
    { id: '06', numero: '06', titulo: 'Tire uma foto com quem você escolheria para cantar em um karaokê.', pontos: 10, oficial: true },
    { id: '07', numero: '07', titulo: 'Tire uma foto fazendo um brinde com um colega, com a bebida de sua preferência.', pontos: 10, oficial: true },
    { id: '08', numero: '08', titulo: 'Tire uma foto com mais três colegas de setores diferentes.', pontos: 15, oficial: true },
    { id: '09', numero: '09', titulo: 'Tire uma foto com um colega e façam uma careta juntos.', pontos: 10, oficial: true },
    { id: '10', numero: '10', titulo: 'Tire uma foto com seu gestor.', pontos: 15, oficial: true }
];

let customChallenges = [];

function normalizeKey(str) {
    return (str || '').trim().toLowerCase();
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getAllChallenges() {
    return [...DESAFIOS_OFICIAIS, ...customChallenges];
}

async function loadCustomChallenges() {
    try {
        const q = query(collection(db, "desafios"), orderBy("timestamp", "desc"));
        const snapshot = await getDocs(q);
        const officialTitles = new Set(DESAFIOS_OFICIAIS.map(d => normalizeKey(d.titulo)));
        const loaded = [];

        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            const titulo = (data.titulo || '').trim();
            if (!titulo || officialTitles.has(normalizeKey(titulo))) return;
            loaded.push({
                id: docSnap.id,
                numero: null,
                titulo,
                pontos: Number(data.pontos) > 0 ? Number(data.pontos) : 10,
                oficial: false
            });
        });

        customChallenges = loaded;
    } catch (error) {
        console.error("Erro ao carregar desafios extras:", error);
    }
}

function resolveChallenge({ desafioId = null, desafio = null, pontos = null } = {}) {
    if (!desafioId && !desafio) return null;

    if (desafioId) {
        const byId = getAllChallenges().find(c => c.id === String(desafioId));
        if (byId) return byId;
    }

    if (desafio) {
        const normTitle = normalizeKey(desafio);
        const byTitle = getAllChallenges().find(c => normalizeKey(c.titulo) === normTitle);
        if (byTitle) return byTitle;

        return {
            id: desafioId || `custom:${normTitle}`,
            numero: null,
            titulo: desafio.trim(),
            pontos: Number(pontos) > 0 ? Number(pontos) : 0,
            oficial: false
        };
    }

    return null;
}

// Referências HTML
const homeScreen = document.getElementById('homeScreen');
const managerScreen = document.getElementById('managerScreen');
const uploadScreen = document.getElementById('uploadScreen');
const presentationScreen = document.getElementById('presentationScreen');
const adminScreen = document.getElementById('adminScreen');
const qrGeneratorScreen = document.getElementById('qrGeneratorScreen');
const challengeScreen = document.getElementById('challengeScreen');
const challengesAdminScreen = document.getElementById('challengesAdminScreen');
const rankingScreen = document.getElementById('rankingScreen');

const btnManagerAccess = document.getElementById('btnManagerAccess');
const btnBackFromManager = document.getElementById('btnBackFromManager');
const btnLockManager = document.getElementById('btnLockManager');
const managerAuthModal = document.getElementById('managerAuthModal');
const managerAuthForm = document.getElementById('managerAuthForm');
const managerPasswordInput = document.getElementById('managerPasswordInput');
const managerAuthError = document.getElementById('managerAuthError');
const btnCancelManagerAuth = document.getElementById('btnCancelManagerAuth');

const btnUploadMode = document.getElementById('btnUploadMode');
const btnPresentationMode = document.getElementById('btnPresentationMode');
const btnBackFromUpload = document.getElementById('btnBackFromUpload');
const btnExitPresentation = document.getElementById('btnExitPresentation');
const btnAdminMode = document.getElementById('btnAdminMode');
const btnBackFromAdmin = document.getElementById('btnBackFromAdmin');
const adminGrid = document.getElementById('adminGrid');
const watermark = document.getElementById('watermark');
const nomeInput = document.getElementById('nomeInput');

const btnQrMode = document.getElementById('btnQrMode');
const btnBackFromQr = document.getElementById('btnBackFromQr');
const desafioInput = document.getElementById('desafioInput');
const desafioPontosInput = document.getElementById('desafioPontosInput');
const btnGenerateQr = document.getElementById('btnGenerateQr');
const btnChallengesAdminMode = document.getElementById('btnChallengesAdminMode');
const btnRankingMode = document.getElementById('btnRankingMode');
const btnBackFromRanking = document.getElementById('btnBackFromRanking');
const rankingList = document.getElementById('rankingList');

const challengeTextDisplay = document.getElementById('challengeTextDisplay');
const challengePointsBadge = document.getElementById('challengePointsBadge');
const nomeDesafioInput = document.getElementById('nomeDesafioInput');
const btnAcceptChallenge = document.getElementById('btnAcceptChallenge');
const btnSkipChallenge = document.getElementById('btnSkipChallenge');
const challengeBadge = document.getElementById('challengeBadge');
const uploadChallengeSelect = document.getElementById('uploadChallengeSelect');
const activeChallengeBanner = document.getElementById('activeChallengeBanner');
const challengesSummary = document.getElementById('challengesSummary');

let currentChallenge = null;

function setCurrentChallenge(challengeObj) {
    currentChallenge = challengeObj || null;

    if (uploadChallengeSelect) {
        uploadChallengeSelect.value = currentChallenge ? currentChallenge.id : '';
    }

    if (activeChallengeBanner) {
        if (currentChallenge) {
            const prefix = currentChallenge.numero ? `Desafio #${currentChallenge.numero}` : 'Desafio';
            activeChallengeBanner.innerHTML = `
                <span><strong>${escapeHtml(prefix)}:</strong> ${escapeHtml(currentChallenge.titulo)}</span>
                <span class="points-badge">+${currentChallenge.pontos} pts</span>
            `;
            activeChallengeBanner.classList.remove('hidden');
        } else {
            activeChallengeBanner.classList.add('hidden');
            activeChallengeBanner.innerHTML = '';
        }
    }
}

function populateUploadChallengeSelect() {
    if (!uploadChallengeSelect) return;

    const selectedId = currentChallenge ? currentChallenge.id : '';
    uploadChallengeSelect.innerHTML = '<option value="">Foto livre (sem desafio - 0 pts)</option>';

    getAllChallenges().forEach(challenge => {
        const option = document.createElement('option');
        option.value = challenge.id;
        const prefix = challenge.numero ? `#${challenge.numero} ` : '';
        option.textContent = `${prefix}(${challenge.pontos} pts) - ${challenge.titulo}`;
        uploadChallengeSelect.appendChild(option);
    });

    if (selectedId) {
        uploadChallengeSelect.value = selectedId;
    }
}

if (uploadChallengeSelect) {
    uploadChallengeSelect.addEventListener('change', () => {
        const selectedId = uploadChallengeSelect.value;
        if (!selectedId) {
            setCurrentChallenge(null);
            return;
        }
        const found = getAllChallenges().find(c => c.id === selectedId);
        setCurrentChallenge(found || null);
    });
}

const fileInput = document.getElementById('fileInput');
const uploadBox = document.getElementById('uploadBox');
const previewContainer = document.getElementById('previewContainer');
const imagePreview = document.getElementById('imagePreview');
const btnSubmitPhoto = document.getElementById('btnSubmitPhoto');
const uploadStatus = document.getElementById('uploadStatus');

const carouselContainer = document.getElementById('carouselContainer');
const emptyState = document.getElementById('emptyState');
const carouselImg = document.getElementById('carouselImg');

let currentBase64Image = null;
let carouselImages = [];
let currentCarouselIndex = 0;
let carouselInterval = null;
const CAROUSEL_INTERVAL_MS = 5000; // Troca de foto a cada 5 segundos

// --- CONTROLE DE ACESSO DA GERÊNCIA ---
let pendingManagerAction = null;

function isManagerUnlocked() {
    return sessionStorage.getItem(MANAGER_SESSION_KEY) === 'true';
}

function updateManagerAccessButton() {
    if (!btnManagerAccess) return;
    if (isManagerUnlocked()) {
        btnManagerAccess.innerHTML = '<i class="fa-solid fa-unlock-keyhole"></i> Painel da Gerência';
    } else {
        btnManagerAccess.innerHTML = '<i class="fa-solid fa-lock"></i> Área da Gerência';
    }
}

function openManagerAuthModal(onSuccess) {
    pendingManagerAction = onSuccess || null;
    if (managerPasswordInput) managerPasswordInput.value = '';
    if (managerAuthError) managerAuthError.classList.add('hidden');
    if (managerAuthModal) managerAuthModal.classList.remove('hidden');
    if (managerPasswordInput) {
        setTimeout(() => managerPasswordInput.focus(), 50);
    }
}

function closeManagerAuthModal() {
    pendingManagerAction = null;
    if (managerPasswordInput) managerPasswordInput.value = '';
    if (managerAuthError) managerAuthError.classList.add('hidden');
    if (managerAuthModal) managerAuthModal.classList.add('hidden');
}

function requireManagerAccess(action) {
    if (isManagerUnlocked()) {
        action();
    } else {
        openManagerAuthModal(action);
    }
}

function lockManagerAccess() {
    sessionStorage.removeItem(MANAGER_SESSION_KEY);
    updateManagerAccessButton();
    stopPresentationMode();
    stopAdminMode();
    showScreen(homeScreen);
}

if (managerAuthForm) {
    managerAuthForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const typedPassword = managerPasswordInput ? managerPasswordInput.value : '';
        if (typedPassword === SENHA_GERENCIA) {
            sessionStorage.setItem(MANAGER_SESSION_KEY, 'true');
            updateManagerAccessButton();
            const actionToRun = pendingManagerAction;
            closeManagerAuthModal();
            if (typeof actionToRun === 'function') {
                actionToRun();
            }
        } else {
            if (managerAuthError) managerAuthError.classList.remove('hidden');
            if (managerPasswordInput) {
                managerPasswordInput.focus();
                managerPasswordInput.select();
            }
        }
    });
}

if (btnCancelManagerAuth) {
    btnCancelManagerAuth.addEventListener('click', closeManagerAuthModal);
}

if (managerAuthModal) {
    managerAuthModal.addEventListener('click', (e) => {
        if (e.target === managerAuthModal) {
            closeManagerAuthModal();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && managerAuthModal && !managerAuthModal.classList.contains('hidden')) {
        closeManagerAuthModal();
    }
});

if (btnManagerAccess) {
    btnManagerAccess.addEventListener('click', () => {
        requireManagerAccess(() => showScreen(managerScreen));
    });
}

if (btnBackFromManager) {
    btnBackFromManager.addEventListener('click', () => showScreen(homeScreen));
}

if (btnLockManager) {
    btnLockManager.addEventListener('click', lockManagerAccess);
}

// Verificação de URL para Desafio
window.addEventListener('DOMContentLoaded', async () => {
    updateManagerAccessButton();
    populateUploadChallengeSelect();

    const urlParams = new URLSearchParams(window.location.search);
    const desafioId = urlParams.get('desafioId');
    const desafio = urlParams.get('desafio');

    if (desafioId || desafio) {
        let resolved = resolveChallenge({ desafioId, desafio });
        if (!resolved || !resolved.oficial) {
            await loadCustomChallenges();
            populateUploadChallengeSelect();
            resolved = resolveChallenge({ desafioId, desafio });
        }
        if (resolved) {
            setCurrentChallenge(resolved);
            challengeTextDisplay.textContent = `"${resolved.titulo}"`;
            if (challengePointsBadge) {
                const labelNum = resolved.numero ? `Desafio #${resolved.numero} • ` : '';
                challengePointsBadge.textContent = `${labelNum}Vale ${resolved.pontos} pontos`;
                challengePointsBadge.classList.remove('hidden');
            }
            showScreen(challengeScreen);
        }
    } else {
        await loadCustomChallenges();
        populateUploadChallengeSelect();
    }
});

// --- NAVEGAÇÃO ---
function showScreen(screen) {
    homeScreen.classList.add('hidden');
    if (managerScreen) managerScreen.classList.add('hidden');
    uploadScreen.classList.add('hidden');
    presentationScreen.classList.add('hidden');
    adminScreen.classList.add('hidden');
    qrGeneratorScreen.classList.add('hidden');
    challengeScreen.classList.add('hidden');
    challengesAdminScreen.classList.add('hidden');
    rankingScreen.classList.add('hidden');
    
    screen.classList.remove('hidden');
}

function returnToManagerOrHome() {
    showScreen(isManagerUnlocked() ? managerScreen : homeScreen);
}

btnUploadMode.addEventListener('click', () => {
    if (!nomeInput.value.trim()) {
        alert('Por favor, digite seu nome antes de enviar fotos!');
        nomeInput.focus();
        return;
    }
    populateUploadChallengeSelect();
    setCurrentChallenge(null);
    showScreen(uploadScreen);
    resetUploadForm(false);
});

btnPresentationMode.addEventListener('click', () => {
    requireManagerAccess(() => {
        showScreen(presentationScreen);
        startPresentationMode();
    });
});

btnAdminMode.addEventListener('click', () => {
    requireManagerAccess(() => {
        showScreen(adminScreen);
        startAdminMode();
    });
});

btnBackFromUpload.addEventListener('click', () => showScreen(homeScreen));
btnBackFromAdmin.addEventListener('click', () => {
    stopAdminMode();
    returnToManagerOrHome();
});

btnExitPresentation.addEventListener('click', () => {
    stopPresentationMode();
    returnToManagerOrHome();
});

// Lógica QR Code
btnQrMode.addEventListener('click', () => {
    requireManagerAccess(() => {
        showScreen(qrGeneratorScreen);
    });
});

btnBackFromQr.addEventListener('click', () => {
    desafioInput.value = '';
    if (desafioPontosInput) desafioPontosInput.value = '10';
    returnToManagerOrHome();
});

btnGenerateQr.addEventListener('click', async () => {
    const desafioText = desafioInput.value.trim();
    const pontos = desafioPontosInput ? parseInt(desafioPontosInput.value, 10) : 10;

    if (!desafioText) {
        alert('Por favor, defina um desafio.');
        return;
    }
    if (isNaN(pontos) || pontos <= 0) {
        alert('Por favor, informe uma pontuação válida maior que zero.');
        return;
    }

    const jaExisteOficial = DESAFIOS_OFICIAIS.some(d => normalizeKey(d.titulo) === normalizeKey(desafioText));
    if (jaExisteOficial) {
        alert('Este desafio já está na lista oficial!');
        return;
    }

    try {
        const q = query(collection(db, "desafios"), where("titulo", "==", desafioText));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            await addDoc(collection(db, "desafios"), {
                titulo: desafioText,
                pontos: pontos,
                timestamp: serverTimestamp()
            });
        }

        await loadCustomChallenges();
        populateUploadChallengeSelect();

        desafioInput.value = '';
        if (desafioPontosInput) desafioPontosInput.value = '10';
        const status = document.getElementById('desafioSaveStatus');
        status.classList.remove('hidden');
        setTimeout(() => status.classList.add('hidden'), 3000);

    } catch(e) {
        console.error("Erro ao salvar desafio:", e);
        alert("Erro ao salvar desafio.");
    }
});

// Lógica Desafio Modal
btnAcceptChallenge.addEventListener('click', () => {
    if (!nomeDesafioInput.value.trim()) {
        alert('Por favor, digite seu nome.');
        nomeDesafioInput.focus();
        return;
    }
    nomeInput.value = nomeDesafioInput.value.trim();
    populateUploadChallengeSelect();
    setCurrentChallenge(currentChallenge);
    showScreen(uploadScreen);
    resetUploadForm(false);
});

btnSkipChallenge.addEventListener('click', () => {
    if (!nomeDesafioInput.value.trim()) {
        alert('Por favor, digite seu nome.');
        nomeDesafioInput.focus();
        return;
    }
    nomeInput.value = nomeDesafioInput.value.trim();
    populateUploadChallengeSelect();
    setCurrentChallenge(null); // Ignora o desafio
    showScreen(uploadScreen);
    resetUploadForm(false);
});

// --- LÓGICA DE UPLOAD ---
const handleFileSelection = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Converter para base64 com resize usando Canvas
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 1024;
            const MAX_HEIGHT = 1024;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Qualidade JPEG 0.7 reduz bastante o tamanho garantindo qualidade ok pra tela
            currentBase64Image = canvas.toDataURL('image/jpeg', 0.7);
            
            // Exibir preview
            imagePreview.src = currentBase64Image;
            uploadBox.classList.add('hidden');
            previewContainer.classList.remove('hidden');
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
};

const cameraInput = document.getElementById('cameraInput');
const galleryInput = document.getElementById('galleryInput');
const btnOpenCamera = document.getElementById('btnOpenCamera');
const btnOpenGallery = document.getElementById('btnOpenGallery');
const btnDiscardPhoto = document.getElementById('btnDiscardPhoto');

if(btnOpenCamera) btnOpenCamera.addEventListener('click', () => cameraInput.click());
if(btnOpenGallery) btnOpenGallery.addEventListener('click', () => galleryInput.click());

if(cameraInput) cameraInput.addEventListener('change', handleFileSelection);
if(galleryInput) galleryInput.addEventListener('change', handleFileSelection);

if(btnDiscardPhoto) {
    btnDiscardPhoto.addEventListener('click', () => {
        // Limpar preview e inputs
        imagePreview.src = '';
        currentBase64Image = null;
        if(cameraInput) cameraInput.value = '';
        if(galleryInput) galleryInput.value = '';
        
        // Voltar para caixa de escolha
        previewContainer.classList.add('hidden');
        uploadBox.classList.remove('hidden');
    });
}

btnSubmitPhoto.addEventListener('click', async () => {
    if (!currentBase64Image) return;

    btnSubmitPhoto.disabled = true;
    uploadStatus.textContent = 'Enviando...';
    uploadStatus.classList.remove('hidden');

    const challengeToSave = currentChallenge;
    const pontosGanhos = challengeToSave ? (Number(challengeToSave.pontos) || 0) : 0;

    try {
        await addDoc(collection(db, "fotos"), {
            dataUrl: currentBase64Image,
            author: nomeInput.value.trim() || 'Desconhecido',
            desafio: challengeToSave ? challengeToSave.titulo : null,
            desafioId: challengeToSave ? challengeToSave.id : null,
            pontos: pontosGanhos,
            timestamp: serverTimestamp()
        });

        const pontosMsg = pontosGanhos > 0 ? ` (+${pontosGanhos} pts)` : '';
        uploadStatus.innerHTML = `<i class="fa-solid fa-circle-check"></i> Foto enviada!${pontosMsg}`;
        uploadStatus.style.color = '#10b981'; // green-500
        uploadStatus.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
        
        setTimeout(() => {
            resetUploadForm(true);
        }, 2000);
    } catch (error) {
        console.error("Erro ao enviar imagem:", error);
        uploadStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Erro ao enviar. Tente novamente.';
        uploadStatus.style.color = '#ef4444'; // red-500
        uploadStatus.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        btnSubmitPhoto.disabled = false;
    }
});

function resetUploadForm(clearChallenge = false) {
    currentBase64Image = null;
    if(cameraInput) cameraInput.value = '';
    if(galleryInput) galleryInput.value = '';
    imagePreview.src = '';
    previewContainer.classList.add('hidden');
    uploadBox.classList.remove('hidden');
    uploadStatus.classList.add('hidden');
    btnSubmitPhoto.disabled = false;
    
    // reset status style
    uploadStatus.style.color = 'var(--primary)';
    uploadStatus.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';

    if (clearChallenge) {
        setCurrentChallenge(null);
    }
}

// --- LÓGICA DO CARROSSEL (APRESENTAÇÃO) ---
let unsubscribe = null;

function startPresentationMode() {
    // Pedir tela cheia opcionalmente
    if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch((err) => console.log(err));
    }

    // Escutar o banco de dados
    const q = query(collection(db, "fotos"), orderBy("timestamp", "desc"), limit(50));
    
    unsubscribe = onSnapshot(q, (snapshot) => {
        const newImages = [];
        snapshot.forEach((doc) => {
            newImages.push({ id: doc.id, ...doc.data() });
        });

        // Se a lista mudou e temos imagens, atualizamos o array local
        if (newImages.length > 0) {
            carouselImages = newImages;
            emptyState.classList.add('hidden');
            carouselImg.classList.remove('hidden');
            
            // Se o carrossel ainda não estava rodando, iniciar
            if (!carouselInterval) {
                currentCarouselIndex = 0;
                showNextImage();
                carouselInterval = setInterval(showNextImage, CAROUSEL_INTERVAL_MS);
            }
        } else {
            emptyState.classList.remove('hidden');
            carouselImg.classList.add('hidden');
        }
    }, (error) => {
        console.error("Erro ao escutar fotos:", error);
    });
}

function stopPresentationMode() {
    if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch((err) => console.log(err));
    }
    if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
    }
    if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
    }
    carouselImages = [];
}

function showNextImage() {
    if (carouselImages.length === 0) return;

    // Efeito de fade out
    carouselImg.classList.add('fade-out');

    setTimeout(() => {
        const imgData = carouselImages[currentCarouselIndex];
        carouselImg.src = imgData.dataUrl;
        
        if (imgData.author && imgData.author !== 'Desconhecido') {
            watermark.textContent = `tirada por ${imgData.author}`;
            watermark.classList.remove('hidden');
        } else {
            watermark.classList.add('hidden');
        }

        if (imgData.desafio || imgData.desafioId) {
            const resolved = resolveChallenge(imgData);
            if (resolved) {
                const numLabel = resolved.numero ? ` #${resolved.numero}` : '';
                const ptsLabel = resolved.pontos > 0 ? ` (+${resolved.pontos} pts)` : '';
                challengeBadge.textContent = `Desafio${numLabel}${ptsLabel}: ${resolved.titulo}`;
                challengeBadge.classList.remove('hidden');
            } else {
                challengeBadge.classList.add('hidden');
            }
        } else {
            challengeBadge.classList.add('hidden');
        }

        // Efeito de fade in
        carouselImg.classList.remove('fade-out');
        
        currentCarouselIndex++;
        if (currentCarouselIndex >= carouselImages.length) {
            currentCarouselIndex = 0;
        }
    }, 500); // tempo que deve bater com a transição do css (1s ou 0.5s)
}

// --- LÓGICA DO PAINEL ADMIN ---
let unsubscribeAdmin = null;

function startAdminMode() {
    const q = query(collection(db, "fotos"), orderBy("timestamp", "desc"));
    
    unsubscribeAdmin = onSnapshot(q, (snapshot) => {
        adminGrid.innerHTML = '';
        snapshot.forEach((documento) => {
            const data = documento.data();
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'admin-item';
            
            const img = document.createElement('img');
            img.src = data.dataUrl;
            
            const delBtn = document.createElement('button');
            delBtn.className = 'admin-delete-btn';
            delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
            delBtn.onclick = async () => {
                if(confirm('Tem certeza que deseja excluir esta foto?')) {
                    await deleteDoc(doc(db, "fotos", documento.id));
                }
            };
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'admin-item-info';
            const authorName = data.author || 'Desconhecido';
            const resolved = resolveChallenge(data);
            if (resolved) {
                const tag = resolved.numero ? `#${resolved.numero}` : 'Desafio';
                infoDiv.innerHTML = `
                    <span>${escapeHtml(authorName)}</span>
                    <span class="admin-item-challenge">${escapeHtml(tag)} • ${resolved.pontos} pts</span>
                `;
            } else {
                infoDiv.innerHTML = `<span>${escapeHtml(authorName)}</span>`;
            }

            itemDiv.appendChild(img);
            itemDiv.appendChild(delBtn);
            itemDiv.appendChild(infoDiv);
            adminGrid.appendChild(itemDiv);
        });
    });
}

function stopAdminMode() {
    if (unsubscribeAdmin) {
        unsubscribeAdmin();
        unsubscribeAdmin = null;
    }
}

// --- LÓGICA DO ADMIN DE DESAFIOS ---
const challengesList = document.getElementById('challengesList');
const btnBackFromChallengesAdmin = document.getElementById('btnBackFromChallengesAdmin');

if (btnChallengesAdminMode) {
    btnChallengesAdminMode.addEventListener('click', () => {
        requireManagerAccess(() => {
            showScreen(challengesAdminScreen);
            loadChallengesAdmin();
        });
    });
}

if (btnBackFromChallengesAdmin) {
    btnBackFromChallengesAdmin.addEventListener('click', () => {
        returnToManagerOrHome();
    });
}

function createChallengeCard(challenge) {
    const challengeItem = document.createElement('div');
    challengeItem.className = 'challenge-item';

    const domId = `ch-${String(challenge.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const numBadgeHtml = challenge.numero
        ? `<span class="challenge-num-badge">${escapeHtml(challenge.numero)}</span>`
        : '';
    const deleteBtnHtml = challenge.oficial
        ? ''
        : `<button class="btn-icon delete-challenge-btn" style="color: #dc2626;" title="Excluir Desafio"><i class="fa-solid fa-trash"></i></button>`;

    challengeItem.innerHTML = `
        <div class="challenge-header">
            <div class="challenge-title-group">
                ${numBadgeHtml}
                <h3>${escapeHtml(challenge.titulo)}</h3>
            </div>
            <div class="challenge-actions">
                <span class="points-badge">${challenge.pontos} pts</span>
                <button class="btn secondary generate-inline-qr" title="Gerar QR Code"><i class="fa-solid fa-qrcode"></i> QR Code</button>
                ${deleteBtnHtml}
            </div>
        </div>
        <div class="challenge-body hidden" id="qr-body-${domId}">
            <img id="qr-img-${domId}" src="" alt="QR Code" style="width: 200px; height: 200px; border-radius: 12px; border: 4px solid #ddd;" />
            <button class="btn secondary download-inline-qr" style="margin-top: 15px; font-size: 0.9rem; padding: 10px 15px;"><i class="fa-solid fa-download"></i> Baixar Imagem</button>
        </div>
    `;

    // Delete button (apenas para desafios extras)
    const deleteBtn = challengeItem.querySelector('.delete-challenge-btn');
    if (deleteBtn) {
        deleteBtn.onclick = async (e) => {
            e.stopPropagation();
            if (confirm('Tem certeza que deseja excluir este desafio?')) {
                await deleteDoc(doc(db, "desafios", challenge.id));
                loadChallengesAdmin();
            }
        };
    }

    // Generate QR Code inline button
    const generateBtn = challengeItem.querySelector('.generate-inline-qr');
    generateBtn.onclick = (e) => {
        e.stopPropagation();
        const bodyElem = document.getElementById(`qr-body-${domId}`);
        const imgElem = document.getElementById(`qr-img-${domId}`);

        if (!bodyElem.classList.contains('hidden')) {
            bodyElem.classList.add('hidden');
            return;
        }

        // Hide others
        document.querySelectorAll('.challenge-body').forEach(el => el.classList.add('hidden'));

        const baseUrl = window.location.origin + window.location.pathname;
        const queryParam = challenge.oficial
            ? `desafioId=${encodeURIComponent(challenge.id)}`
            : `desafio=${encodeURIComponent(challenge.titulo)}`;
        const finalUrl = `${baseUrl}?${queryParam}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(finalUrl)}&margin=10`;

        imgElem.src = qrUrl;
        bodyElem.classList.remove('hidden');
    };

    // Download Inline QR
    const downloadBtn = challengeItem.querySelector('.download-inline-qr');
    downloadBtn.onclick = async (e) => {
        e.stopPropagation();
        const imgElem = document.getElementById(`qr-img-${domId}`);
        const qrUrl = imgElem.src;
        if (!qrUrl) return;

        try {
            const response = await fetch(qrUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            const filePrefix = challenge.numero ? `desafio_${challenge.numero}` : challenge.titulo.substring(0, 15).replace(/\s+/g, '_');
            a.download = `qrcode_${filePrefix}.png`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Erro ao baixar QR code", err);
        }
    };

    return challengeItem;
}

async function loadChallengesAdmin() {
    challengesList.innerHTML = '<p style="text-align:center;">Carregando desafios...</p>';

    await loadCustomChallenges();
    populateUploadChallengeSelect();

    const totalPontosOficiais = DESAFIOS_OFICIAIS.reduce((acc, item) => acc + item.pontos, 0);
    if (challengesSummary) {
        const extrasText = customChallenges.length > 0 ? ` + ${customChallenges.length} extra(s)` : '';
        challengesSummary.innerHTML = `
            <span>${DESAFIOS_OFICIAIS.length} desafios oficiais${extrasText}</span>
            <span class="points-badge">Total oficial: ${totalPontosOficiais} pts</span>
        `;
    }

    challengesList.innerHTML = '';

    DESAFIOS_OFICIAIS.forEach(challenge => {
        challengesList.appendChild(createChallengeCard(challenge));
    });

    if (customChallenges.length > 0) {
        const extraHeading = document.createElement('div');
        extraHeading.className = 'challenges-section-title';
        extraHeading.textContent = 'Desafios Extras (Personalizados)';
        challengesList.appendChild(extraHeading);

        customChallenges.forEach(challenge => {
            challengesList.appendChild(createChallengeCard(challenge));
        });
    }
}

// --- LÓGICA DE RANKING ---
if (btnRankingMode) {
    btnRankingMode.addEventListener('click', () => {
        requireManagerAccess(() => {
            showScreen(rankingScreen);
            loadRanking();
        });
    });
}

if (btnBackFromRanking) {
    btnBackFromRanking.addEventListener('click', () => {
        returnToManagerOrHome();
    });
}

async function loadRanking() {
    rankingList.innerHTML = '<p style="text-align:center;">Carregando ranking...</p>';
    
    try {
        await loadCustomChallenges();
        const q = query(collection(db, "fotos"));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            rankingList.innerHTML = '<p style="text-align:center;">Nenhuma foto enviada ainda.</p>';
            return;
        }

        const participantes = {};
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            let author = (data.author || 'Desconhecido').trim();
            if (author === '') author = 'Desconhecido';
            const authorKey = normalizeKey(author);

            if (!participantes[authorKey]) {
                participantes[authorKey] = {
                    name: author,
                    pontos: 0,
                    desafiosConcluidos: new Set(),
                    fotosCount: 0
                };
            }

            const entry = participantes[authorKey];
            entry.fotosCount += 1;

            const resolved = resolveChallenge(data);
            if (resolved && resolved.pontos > 0) {
                const challengeKey = resolved.oficial
                    ? `oficial:${resolved.id}`
                    : `custom:${normalizeKey(resolved.titulo)}`;

                if (!entry.desafiosConcluidos.has(challengeKey)) {
                    entry.desafiosConcluidos.add(challengeKey);
                    entry.pontos += Number(resolved.pontos) || 0;
                }
            }
        });

        // Transformar em array, ordenar por pontos -> desafios concluídos -> fotos -> nome
        const sortedRanking = Object.values(participantes)
            .map(item => ({
                name: item.name,
                pontos: item.pontos,
                desafiosCount: item.desafiosConcluidos.size,
                fotosCount: item.fotosCount
            }))
            .sort((a, b) => {
                if (b.pontos !== a.pontos) return b.pontos - a.pontos;
                if (b.desafiosCount !== a.desafiosCount) return b.desafiosCount - a.desafiosCount;
                if (b.fotosCount !== a.fotosCount) return b.fotosCount - a.fotosCount;
                return a.name.localeCompare(b.name, 'pt-BR');
            });

        rankingList.innerHTML = '';
        
        sortedRanking.forEach((item, index) => {
            const pos = index + 1;
            let icon = '';
            if (pos === 1) icon = '🥇 ';
            else if (pos === 2) icon = '🥈 ';
            else if (pos === 3) icon = '🥉 ';

            const desafiosLabel = customChallenges.length === 0
                ? `${item.desafiosCount}/${DESAFIOS_OFICIAIS.length} desafios`
                : `${item.desafiosCount} ${item.desafiosCount === 1 ? 'desafio' : 'desafios'}`;
            const fotosLabel = `${item.fotosCount} ${item.fotosCount === 1 ? 'foto' : 'fotos'}`;

            const div = document.createElement('div');
            div.className = 'ranking-item';
            div.innerHTML = `
                <span class="rank-pos">${pos}º</span>
                <div class="rank-info">
                    <span class="rank-name">${icon}${escapeHtml(item.name)}</span>
                    <span class="rank-details">${desafiosLabel} • ${fotosLabel}</span>
                </div>
                <span class="rank-count">${item.pontos} pts</span>
            `;
            rankingList.appendChild(div);
        });

    } catch (error) {
        console.error("Erro ao carregar ranking:", error);
        rankingList.innerHTML = '<p style="text-align:center; color:red;">Erro ao carregar ranking.</p>';
    }
}
