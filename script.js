const languages = {
    "en-GB": "English",
    "es-ES": "Spanish",
    "fr-FR": "French",
    "de-DE": "German",
    "it-IT": "Italian",
    "pt-PT": "Portuguese",
    "ru-RU": "Russian",
    "ja-JP": "Japanese",
    "ko-KR": "Korean",
    "zh-CN": "Chinese",
    "ar-SA": "Arabic",
    "hi-IN": "Hindi",
    "tr-TR": "Turkish",
    "nl-NL": "Dutch",
    "pl-PL": "Polish",
    "sv-SE": "Swedish",
    "da-DK": "Danish",
    "fi-FI": "Finnish",
    "el-GR": "Greek",
    "cs-CZ": "Czech",
    "hu-HU": "Hungarian",
    "ro-RO": "Romanian",
    "id-ID": "Indonesian",
    "vi-VN": "Vietnamese",
    "th-TH": "Thai"
};

const sourceSelect = document.getElementById('source-lang');
const targetSelect = document.getElementById('target-lang');
const sourceText = document.getElementById('source-text');
const targetText = document.getElementById('target-text');
const charCount = document.getElementById('char-count');
const swapBtn = document.getElementById('swap-langs');
const translateBtn = document.getElementById('translate-btn');
const copySourceBtn = document.getElementById('copy-source');
const copyTargetBtn = document.getElementById('copy-target');
const speechSourceBtn = document.getElementById('speech-source');
const speechTargetBtn = document.getElementById('speech-target');
const toastContainer = document.getElementById('toast-container');

// Populate language dropdowns
function populateLanguages() {
    for (const [code, name] of Object.entries(languages)) {
        const option1 = `<option value="${code}">${name}</option>`;
        const option2 = `<option value="${code}">${name}</option>`;
        sourceSelect.insertAdjacentHTML('beforeend', option1);
        targetSelect.insertAdjacentHTML('beforeend', option2);
    }
    // Set defaults
    sourceSelect.value = "en-GB";
    targetSelect.value = "es-ES";
}

// Character counter
sourceText.addEventListener('input', () => {
    const textLength = sourceText.value.length;
    charCount.textContent = `${textLength}/500`;

    if (textLength > 500) {
        charCount.style.color = '#ef4444'; // Red
        sourceText.value = sourceText.value.substring(0, 500);
        charCount.textContent = `500/500`;
    } else {
        charCount.style.color = 'var(--text-secondary)';
    }
});

// Swap languages and text
swapBtn.addEventListener('click', () => {
    const tempLang = sourceSelect.value;
    sourceSelect.value = targetSelect.value;
    targetSelect.value = tempLang;

    const tempText = sourceText.value;
    sourceText.value = targetText.value;
    targetText.value = tempText;

    // Trigger input event to update char count
    sourceText.dispatchEvent(new Event('input'));
});

// Translate function
translateBtn.addEventListener('click', async () => {
    let text = sourceText.value.trim();
    if (!text) {
        showToast('Please enter text to translate', 'warning');
        return;
    }

    const sourceLang = sourceSelect.value;
    const targetLang = targetSelect.value;

    if (sourceLang === targetLang) {
        targetText.value = text;
        return;
    }

    try {
        translateBtn.classList.add('loading');
        // Handle icon spinning correctly depending on its initial state
        const iconContainer = translateBtn;

        targetText.setAttribute("placeholder", "Translating...");
        // Disable translate button during request
        translateBtn.disabled = true;

        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`);
        const data = await response.json();

        // Handle Translation API response and possible limits
        if (data.responseStatus === 200) {
            targetText.value = data.responseData.translatedText;
        } else {
            console.error("API Error: ", data);
            showToast('Translation error occurred: ' + (data.responseDetails || ''), 'error');
            targetText.value = '';
        }
    } catch (error) {
        showToast('Network error, please try again', 'error');
        console.error("Fetch error:", error);
    } finally {
        translateBtn.classList.remove('loading');
        targetText.setAttribute("placeholder", "Translation will appear here...");
        translateBtn.disabled = false;
    }
});

// Copy to Clipboard
function copyText(element) {
    if (!element.value) return;
    navigator.clipboard.writeText(element.value).then(() => {
        showToast('Text copied to clipboard!', 'success');
    }).catch(err => {
        showToast('Failed to copy text', 'error');
        console.error('Clipboard error:', err);
    });
}

copySourceBtn.addEventListener('click', () => copyText(sourceText));
copyTargetBtn.addEventListener('click', () => copyText(targetText));

// Text to Speech
// Pre-load voices on some browsers
window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();

function speak(text, lang) {
    if (!text) return;
    // Check if browser supports speech synthesis
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        
        const voices = window.speechSynthesis.getVoices();
        const targetLangCode = lang.split('-')[0];
        
        // Try to find exact match first, then base language match
        const voice = voices.find(v => v.lang === lang) || 
                      voices.find(v => v.lang.startsWith(targetLangCode));
        
        if (voice) {
            utterance.voice = voice;
        }

        window.speechSynthesis.speak(utterance);
    } else {
        showToast('Text-to-speech not supported in this browser', 'warning');
    }
}

speechSourceBtn.addEventListener('click', () => {
    speak(sourceText.value, sourceSelect.value);
});

speechTargetBtn.addEventListener('click', () => {
    speak(targetText.value, targetSelect.value);
});

// Toast Notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast';

    let icon = '';
    switch (type) {
        case 'success': icon = '<i class="fa-solid fa-check-circle" style="color: #22c55e"></i>'; break;
        case 'error': icon = '<i class="fa-solid fa-circle-exclamation" style="color: #ef4444"></i>'; break;
        case 'warning': icon = '<i class="fa-solid fa-triangle-exclamation" style="color: #f59e0b"></i>'; break;
        default: icon = '<i class="fa-solid fa-info-circle" style="color: var(--accent)"></i>';
    }

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize
populateLanguages();
