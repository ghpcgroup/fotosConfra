import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, limit, deleteDoc, doc, where, getDocs, updateDoc } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";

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
const LOCKED_AUTHOR_KEY = "fotosConfra_lockedAuthorName";

// --- DESAFIOS OFICIAIS ---
const DESAFIOS_OFICIAIS = [
    { id: '01', numero: '01', titulo: 'Tire uma foto com a pessoa mais divertida do seu setor.', oficial: true },
    { id: '02', numero: '02', titulo: 'Tire uma foto com alguém usando a mesma cor de roupa que você.', oficial: true },
    { id: '03', numero: '03', titulo: 'Tire uma foto com quem mais te dá trabalho no setor.', oficial: true },
    { id: '04', numero: '04', titulo: 'Tire uma foto com quem sempre topa tomar um café.', oficial: true },
    { id: '05', numero: '05', titulo: 'Tire uma foto com seu parceiro de almoço.', oficial: true },
    { id: '06', numero: '06', titulo: 'Tire uma foto com quem você escolheria para cantar em um karaokê.', oficial: true },
    { id: '07', numero: '07', titulo: 'Tire uma foto fazendo um brinde com um colega, com a bebida de sua preferência.', oficial: true },
    { id: '08', numero: '08', titulo: 'Tire uma foto com mais três colegas de setores diferentes.', oficial: true },
    { id: '09', numero: '09', titulo: 'Tire uma foto com um colega e façam uma careta juntos.', oficial: true },
    { id: '10', numero: '10', titulo: 'Tire uma foto com seu gestor.', oficial: true }
];

let customChallenges = [];

function cleanDisplayName(str) {
    return (str || '').trim().replace(/\s+/g, ' ');
}

function normalizeKey(str) {
    return cleanDisplayName(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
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
                oficial: false
            });
        });

        customChallenges = loaded;
    } catch (error) {
        console.error("Erro ao carregar desafios extras:", error);
    }
}

function resolveChallenge({ desafioId = null, desafio = null } = {}) {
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
const peopleAdminScreen = document.getElementById('peopleAdminScreen');
const qrGeneratorScreen = document.getElementById('qrGeneratorScreen');
const challengeScreen = document.getElementById('challengeScreen');
const challengesAdminScreen = document.getElementById('challengesAdminScreen');
const rankingScreen = document.getElementById('rankingScreen');

const btnManagerAccess = document.getElementById('btnManagerAccess');
const btnBackFromManager = document.getElementById('btnBackFromManager');
const btnLockManager = document.getElementById('btnLockManager');
const btnResetLockedName = document.getElementById('btnResetLockedName');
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
const lockedNameNotice = document.getElementById('lockedNameNotice');
const nomeError = document.getElementById('nomeError');
const uploadAuthorBadge = document.getElementById('uploadAuthorBadge');

const btnQrMode = document.getElementById('btnQrMode');
const btnBackFromQr = document.getElementById('btnBackFromQr');
const desafioInput = document.getElementById('desafioInput');
const btnGenerateQr = document.getElementById('btnGenerateQr');
const btnChallengesAdminMode = document.getElementById('btnChallengesAdminMode');
const btnPeopleAdminMode = document.getElementById('btnPeopleAdminMode');
const btnBackFromPeopleAdmin = document.getElementById('btnBackFromPeopleAdmin');
const peopleSummary = document.getElementById('peopleSummary');
const peopleSearchInput = document.getElementById('peopleSearchInput');
const peopleList = document.getElementById('peopleList');
const btnRankingMode = document.getElementById('btnRankingMode');
const btnBackFromRanking = document.getElementById('btnBackFromRanking');
const rankingList = document.getElementById('rankingList');

const challengeTextDisplay = document.getElementById('challengeTextDisplay');
const challengeNumberBadge = document.getElementById('challengeNumberBadge');
const nomeDesafioInput = document.getElementById('nomeDesafioInput');
const lockedNameDesafioNotice = document.getElementById('lockedNameDesafioNotice');
const nomeDesafioError = document.getElementById('nomeDesafioError');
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
    uploadChallengeSelect.innerHTML = '<option value="">Foto livre (sem desafio)</option>';

    getAllChallenges().forEach(challenge => {
        const option = document.createElement('option');
        option.value = challenge.id;
        const prefix = challenge.numero ? `#${challenge.numero} - ` : '';
        option.textContent = `${prefix}${challenge.titulo}`;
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
const CAROUSEL_INTERVAL_MS = 3000; // Troca de foto a cada 3 segundos

// --- TRAVA DE NOME E PREVENÇÃO DE DUPLICIDADE ---
function getLockedAuthorName() {
    return cleanDisplayName(localStorage.getItem(LOCKED_AUTHOR_KEY) || '');
}

function applyLockedNameUI() {
    const lockedName = getLockedAuthorName();

    if (nomeInput) {
        if (lockedName) {
            nomeInput.value = lockedName;
            nomeInput.readOnly = true;
            nomeInput.disabled = true;
        } else {
            nomeInput.readOnly = false;
            nomeInput.disabled = false;
        }
    }

    if (nomeDesafioInput) {
        if (lockedName) {
            nomeDesafioInput.value = lockedName;
            nomeDesafioInput.readOnly = true;
            nomeDesafioInput.disabled = true;
        } else {
            nomeDesafioInput.readOnly = false;
            nomeDesafioInput.disabled = false;
        }
    }

    const noticeHtml = lockedName
        ? '<i class="fa-solid fa-lock"></i> Nome travado neste aparelho'
        : '';

    if (lockedNameNotice) {
        lockedNameNotice.innerHTML = noticeHtml;
        lockedNameNotice.classList.toggle('hidden', !lockedName);
    }

    if (lockedNameDesafioNotice) {
        lockedNameDesafioNotice.innerHTML = noticeHtml;
        lockedNameDesafioNotice.classList.toggle('hidden', !lockedName);
    }

    if (uploadAuthorBadge) {
        if (lockedName) {
            uploadAuthorBadge.innerHTML = `<i class="fa-solid fa-user-lock"></i> Enviando como: <strong>${escapeHtml(lockedName)}</strong>`;
            uploadAuthorBadge.classList.remove('hidden');
        } else {
            uploadAuthorBadge.classList.add('hidden');
        }
    }
}

async function validateAndLockAuthorName(rawName, errorElem, inputElem, triggerBtn) {
    if (errorElem) errorElem.classList.add('hidden');

    const alreadyLocked = getLockedAuthorName();
    if (alreadyLocked) {
        applyLockedNameUI();
        return alreadyLocked;
    }

    const cleaned = cleanDisplayName(rawName);
    if (!cleaned) {
        if (errorElem) {
            errorElem.textContent = 'Por favor, digite seu nome antes de enviar fotos!';
            errorElem.classList.remove('hidden');
        }
        if (inputElem) inputElem.focus();
        return null;
    }

    const targetKey = normalizeKey(cleaned);

    if (triggerBtn) triggerBtn.disabled = true;
    try {
        const snapshot = await getDocs(collection(db, "fotos"));
        let alreadyExists = false;
        snapshot.forEach(docSnap => {
            const existingAuthor = docSnap.data().author;
            if (existingAuthor && normalizeKey(existingAuthor) === targetKey) {
                alreadyExists = true;
            }
        });

        if (alreadyExists) {
            if (errorElem) {
                errorElem.textContent = `O nome "${cleaned}" já está em uso! Adicione seu sobrenome ou apelido para não duplicar no ranking.`;
                errorElem.classList.remove('hidden');
            }
            if (inputElem) {
                inputElem.focus();
                inputElem.select();
            }
            return null;
        }
    } catch (error) {
        console.error("Erro ao verificar duplicidade de nome:", error);
    } finally {
        if (triggerBtn) triggerBtn.disabled = false;
    }

    localStorage.setItem(LOCKED_AUTHOR_KEY, cleaned);
    applyLockedNameUI();
    return cleaned;
}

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
    stopPeopleAdminMode();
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

if (btnResetLockedName) {
    btnResetLockedName.addEventListener('click', () => {
        requireManagerAccess(() => {
            const currentLocked = getLockedAuthorName();
            if (!currentLocked) {
                alert('Nenhum nome está travado neste aparelho no momento.');
                return;
            }
            if (confirm(`Deseja destravar o nome "${currentLocked}" neste aparelho?`)) {
                localStorage.removeItem(LOCKED_AUTHOR_KEY);
                if (nomeInput) nomeInput.value = '';
                if (nomeDesafioInput) nomeDesafioInput.value = '';
                applyLockedNameUI();
                alert('Nome destravado com sucesso neste aparelho!');
            }
        });
    });
}

// Verificação de URL para Desafio
window.addEventListener('DOMContentLoaded', async () => {
    updateManagerAccessButton();
    applyLockedNameUI();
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
            if (challengeNumberBadge) {
                if (resolved.numero) {
                    challengeNumberBadge.textContent = `Desafio #${resolved.numero}`;
                    challengeNumberBadge.classList.remove('hidden');
                } else {
                    challengeNumberBadge.classList.add('hidden');
                }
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
    if (peopleAdminScreen) peopleAdminScreen.classList.add('hidden');
    qrGeneratorScreen.classList.add('hidden');
    challengeScreen.classList.add('hidden');
    challengesAdminScreen.classList.add('hidden');
    rankingScreen.classList.add('hidden');
    
    screen.classList.remove('hidden');
}

function returnToManagerOrHome() {
    showScreen(isManagerUnlocked() ? managerScreen : homeScreen);
}

btnUploadMode.addEventListener('click', async () => {
    const lockedAuthor = await validateAndLockAuthorName(nomeInput.value, nomeError, nomeInput, btnUploadMode);
    if (!lockedAuthor) return;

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
    returnToManagerOrHome();
});

btnGenerateQr.addEventListener('click', async () => {
    const desafioText = desafioInput.value.trim();

    if (!desafioText) {
        alert('Por favor, defina um desafio.');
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
                timestamp: serverTimestamp()
            });
        }

        await loadCustomChallenges();
        populateUploadChallengeSelect();

        desafioInput.value = '';
        const status = document.getElementById('desafioSaveStatus');
        status.classList.remove('hidden');
        setTimeout(() => status.classList.add('hidden'), 3000);

    } catch(e) {
        console.error("Erro ao salvar desafio:", e);
        alert("Erro ao salvar desafio.");
    }
});

// Lógica Desafio Modal
btnAcceptChallenge.addEventListener('click', async () => {
    const lockedAuthor = await validateAndLockAuthorName(nomeDesafioInput.value, nomeDesafioError, nomeDesafioInput, btnAcceptChallenge);
    if (!lockedAuthor) return;

    populateUploadChallengeSelect();
    setCurrentChallenge(currentChallenge);
    showScreen(uploadScreen);
    resetUploadForm(false);
});

btnSkipChallenge.addEventListener('click', async () => {
    const lockedAuthor = await validateAndLockAuthorName(nomeDesafioInput.value, nomeDesafioError, nomeDesafioInput, btnSkipChallenge);
    if (!lockedAuthor) return;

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
    const authorToSave = getLockedAuthorName() || cleanDisplayName(nomeInput.value) || 'Desconhecido';

    try {
        await addDoc(collection(db, "fotos"), {
            dataUrl: currentBase64Image,
            author: authorToSave,
            desafio: challengeToSave ? challengeToSave.titulo : null,
            desafioId: challengeToSave ? challengeToSave.id : null,
            timestamp: serverTimestamp()
        });

        uploadStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> Foto enviada!';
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
        if (carouselImages.length === 0) return;
        if (currentCarouselIndex >= carouselImages.length) {
            currentCarouselIndex = 0;
        }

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
                challengeBadge.textContent = `Desafio${numLabel}: ${resolved.titulo}`;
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
    }, 400); // tempo alinhado com a transição do CSS (0.4s)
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
                const tag = resolved.numero ? `Desafio #${resolved.numero}` : 'Desafio';
                infoDiv.innerHTML = `
                    <span>${escapeHtml(authorName)}</span>
                    <span class="admin-item-challenge">${escapeHtml(tag)}</span>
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

// --- LÓGICA DO GERENCIAMENTO DE PESSOAS ---
let unsubscribePeople = null;
let currentPeopleData = [];
let expandedPersonKey = null;

if (btnPeopleAdminMode) {
    btnPeopleAdminMode.addEventListener('click', () => {
        requireManagerAccess(() => {
            showScreen(peopleAdminScreen);
            startPeopleAdminMode();
        });
    });
}

if (btnBackFromPeopleAdmin) {
    btnBackFromPeopleAdmin.addEventListener('click', () => {
        stopPeopleAdminMode();
        returnToManagerOrHome();
    });
}

if (peopleSearchInput) {
    peopleSearchInput.addEventListener('input', () => {
        renderPeopleList();
    });
}

async function renamePersonPhotos(photoDocs, newName) {
    for (const photo of photoDocs) {
        const docRef = doc(db, "fotos", photo.id);
        try {
            await updateDoc(docRef, { author: newName });
        } catch (err) {
            if (err && err.code === 'permission-denied') {
                await addDoc(collection(db, "fotos"), {
                    dataUrl: photo.dataUrl,
                    author: newName,
                    desafio: photo.desafio || null,
                    desafioId: photo.desafioId || null,
                    timestamp: photo.timestamp || serverTimestamp()
                });
                await deleteDoc(docRef);
            } else {
                throw err;
            }
        }
    }
}

function startPeopleAdminMode() {
    if (peopleSearchInput) peopleSearchInput.value = '';
    expandedPersonKey = null;
    if (peopleList) {
        peopleList.innerHTML = '<p style="text-align:center;">Carregando pessoas...</p>';
    }

    const q = query(collection(db, "fotos"), orderBy("timestamp", "desc"));
    unsubscribePeople = onSnapshot(q, (snapshot) => {
        const grouped = {};
        let totalFotos = 0;

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            let author = cleanDisplayName(data.author || 'Desconhecido');
            if (author === '') author = 'Desconhecido';
            const authorKey = normalizeKey(author);

            if (!grouped[authorKey]) {
                grouped[authorKey] = {
                    key: authorKey,
                    name: author,
                    photos: []
                };
            }

            grouped[authorKey].photos.push({
                id: docSnap.id,
                ...data
            });
            totalFotos += 1;
        });

        currentPeopleData = Object.values(grouped).sort((a, b) => {
            if (b.photos.length !== a.photos.length) return b.photos.length - a.photos.length;
            return a.name.localeCompare(b.name, 'pt-BR');
        });

        if (peopleSummary) {
            const pessoasLabel = `${currentPeopleData.length} ${currentPeopleData.length === 1 ? 'pessoa' : 'pessoas'}`;
            const fotosLabel = `${totalFotos} ${totalFotos === 1 ? 'foto' : 'fotos'}`;
            peopleSummary.innerHTML = `
                <span>${pessoasLabel} participantes</span>
                <span class="points-badge">${fotosLabel} no total</span>
            `;
        }

        renderPeopleList();
    }, (error) => {
        console.error("Erro ao carregar pessoas:", error);
        if (peopleList) {
            peopleList.innerHTML = '<p style="text-align:center; color:red;">Erro ao carregar pessoas.</p>';
        }
    });
}

function stopPeopleAdminMode() {
    if (unsubscribePeople) {
        unsubscribePeople();
        unsubscribePeople = null;
    }
    currentPeopleData = [];
    expandedPersonKey = null;
}

function renderPeopleList() {
    if (!peopleList) return;

    const searchTerm = normalizeKey(peopleSearchInput ? peopleSearchInput.value : '');
    const filtered = searchTerm
        ? currentPeopleData.filter(p => p.key.includes(searchTerm))
        : currentPeopleData;

    peopleList.innerHTML = '';

    if (currentPeopleData.length === 0) {
        peopleList.innerHTML = '<p style="text-align:center;">Nenhuma pessoa enviou fotos ainda.</p>';
        return;
    }

    if (filtered.length === 0) {
        peopleList.innerHTML = '<p style="text-align:center;">Nenhuma pessoa encontrada com esse nome.</p>';
        return;
    }

    filtered.forEach((person) => {
        const personItem = document.createElement('div');
        personItem.className = 'person-item';

        const isExpanded = expandedPersonKey === person.key;
        const fotosCount = person.photos.length;
        const fotosLabel = `${fotosCount} ${fotosCount === 1 ? 'foto enviada' : 'fotos enviadas'}`;

        personItem.innerHTML = `
            <div class="person-header">
                <div class="person-info">
                    <h3><i class="fa-solid fa-user"></i> ${escapeHtml(person.name)}</h3>
                    <span class="person-meta">${fotosLabel}</span>
                </div>
                <div class="person-actions">
                    <button class="btn secondary person-photos-btn" title="Ver fotos desta pessoa">
                        <i class="fa-solid fa-images"></i> ${isExpanded ? 'Ocultar' : 'Ver Fotos'}
                    </button>
                    <button class="btn-icon person-rename-btn" title="Renomear ou unificar pessoa">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn-icon person-delete-btn" style="color: #dc2626;" title="Excluir pessoa e todas as suas fotos">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="person-photos-body ${isExpanded ? '' : 'hidden'}">
                <div class="person-photos-grid"></div>
            </div>
        `;

        const photosBtn = personItem.querySelector('.person-photos-btn');
        const photosBody = personItem.querySelector('.person-photos-body');
        const photosGrid = personItem.querySelector('.person-photos-grid');

        const populatePhotosGrid = () => {
            photosGrid.innerHTML = '';
            person.photos.forEach((photo) => {
                const thumbDiv = document.createElement('div');
                thumbDiv.className = 'admin-item';

                const img = document.createElement('img');
                img.src = photo.dataUrl;

                const delPhotoBtn = document.createElement('button');
                delPhotoBtn.className = 'admin-delete-btn';
                delPhotoBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
                delPhotoBtn.title = 'Excluir esta foto';
                delPhotoBtn.onclick = async () => {
                    if (confirm('Tem certeza que deseja excluir esta foto?')) {
                        await deleteDoc(doc(db, "fotos", photo.id));
                    }
                };

                thumbDiv.appendChild(img);
                thumbDiv.appendChild(delPhotoBtn);

                const resolved = resolveChallenge(photo);
                if (resolved) {
                    const infoDiv = document.createElement('div');
                    infoDiv.className = 'admin-item-info';
                    const tag = resolved.numero ? `Desafio #${resolved.numero}` : 'Desafio';
                    infoDiv.innerHTML = `<span class="admin-item-challenge">${escapeHtml(tag)}</span>`;
                    thumbDiv.appendChild(infoDiv);
                }

                photosGrid.appendChild(thumbDiv);
            });
        };

        if (isExpanded) {
            populatePhotosGrid();
        }

        photosBtn.onclick = () => {
            if (expandedPersonKey === person.key) {
                expandedPersonKey = null;
                photosBody.classList.add('hidden');
                photosBtn.innerHTML = '<i class="fa-solid fa-images"></i> Ver Fotos';
            } else {
                expandedPersonKey = person.key;
                renderPeopleList();
            }
        };

        // Renomear / Unificar pessoa
        const renameBtn = personItem.querySelector('.person-rename-btn');
        renameBtn.onclick = async () => {
            const inputName = prompt(`Digite o novo nome para "${person.name}" (se digitar o nome de outra pessoa, as fotos serão unificadas):`, person.name);
            if (inputName === null) return;

            const cleanedNewName = cleanDisplayName(inputName);
            if (!cleanedNewName) {
                alert('O nome não pode ficar vazio.');
                return;
            }

            if (cleanedNewName === person.name) return;

            const newKey = normalizeKey(cleanedNewName);
            const existingOther = currentPeopleData.find(p => p.key === newKey && p.key !== person.key);
            let finalName = cleanedNewName;

            if (existingOther) {
                const confirmMerge = confirm(
                    `Já existe uma pessoa chamada "${existingOther.name}". Deseja unificar as ${person.photos.length} foto(s) de "${person.name}" com "${existingOther.name}"?`
                );
                if (!confirmMerge) return;
                finalName = existingOther.name;
            }

            renameBtn.disabled = true;
            try {
                await renamePersonPhotos(person.photos, finalName);

                if (normalizeKey(getLockedAuthorName()) === person.key) {
                    localStorage.setItem(LOCKED_AUTHOR_KEY, finalName);
                    applyLockedNameUI();
                }

                if (expandedPersonKey === person.key) {
                    expandedPersonKey = normalizeKey(finalName);
                }
            } catch (error) {
                console.error("Erro ao renomear pessoa:", error);
                alert("Erro ao atualizar o nome da pessoa. Tente novamente.");
            } finally {
                renameBtn.disabled = false;
            }
        };

        // Excluir pessoa e todas as suas fotos
        const deleteBtn = personItem.querySelector('.person-delete-btn');
        deleteBtn.onclick = async () => {
            const confirmMsg = `Tem certeza que deseja excluir "${person.name}" e todas as ${person.photos.length} foto(s) enviada(s) por essa pessoa?`;
            if (!confirm(confirmMsg)) return;

            deleteBtn.disabled = true;
            try {
                for (const photo of person.photos) {
                    await deleteDoc(doc(db, "fotos", photo.id));
                }

                if (normalizeKey(getLockedAuthorName()) === person.key) {
                    localStorage.removeItem(LOCKED_AUTHOR_KEY);
                    if (nomeInput) nomeInput.value = '';
                    if (nomeDesafioInput) nomeDesafioInput.value = '';
                    applyLockedNameUI();
                }

                if (expandedPersonKey === person.key) {
                    expandedPersonKey = null;
                }
            } catch (error) {
                console.error("Erro ao excluir pessoa:", error);
                alert("Erro ao excluir pessoa. Tente novamente.");
            } finally {
                deleteBtn.disabled = false;
            }
        };

        peopleList.appendChild(personItem);
    });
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

    if (challengesSummary) {
        const extrasText = customChallenges.length > 0 ? ` + ${customChallenges.length} extra(s)` : '';
        challengesSummary.innerHTML = `
            <span>${DESAFIOS_OFICIAIS.length} desafios oficiais${extrasText}</span>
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
        const q = query(collection(db, "fotos"));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            rankingList.innerHTML = '<p style="text-align:center;">Nenhuma foto enviada ainda.</p>';
            return;
        }

        const participantes = {};
        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            let author = cleanDisplayName(data.author || 'Desconhecido');
            if (author === '') author = 'Desconhecido';
            const authorKey = normalizeKey(author);

            if (!participantes[authorKey]) {
                participantes[authorKey] = {
                    name: author,
                    fotosCount: 0
                };
            }

            participantes[authorKey].fotosCount += 1;
        });

        // Transformar em array e ordenar por quantidade de fotos -> nome
        const sortedRanking = Object.values(participantes)
            .sort((a, b) => {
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

            const fotosLabel = `${item.fotosCount} ${item.fotosCount === 1 ? 'foto' : 'fotos'}`;

            const div = document.createElement('div');
            div.className = 'ranking-item';
            div.innerHTML = `
                <span class="rank-pos">${pos}º</span>
                <div class="rank-info">
                    <span class="rank-name">${icon}${escapeHtml(item.name)}</span>
                </div>
                <span class="rank-count">${fotosLabel}</span>
            `;
            rankingList.appendChild(div);
        });

    } catch (error) {
        console.error("Erro ao carregar ranking:", error);
        rankingList.innerHTML = '<p style="text-align:center; color:red;">Erro ao carregar ranking.</p>';
    }
}
