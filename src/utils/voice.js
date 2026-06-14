let _voices = [];
let _ready = false;

async function loadVoices() {
  return new Promise((resolve) => {
    const v = window.speechSynthesis.getVoices();
    if (v.length > 0) { _voices = v; _ready = true; resolve(); return; }
    window.speechSynthesis.onvoiceschanged = () => {
      _voices = window.speechSynthesis.getVoices();
      _ready = true;
      resolve();
    };
    setTimeout(() => {
      _voices = window.speechSynthesis.getVoices();
      _ready = true;
      resolve();
    }, 2000);
  });
}

export async function primeVoice() {
  window.speechSynthesis.cancel();
  await loadVoices();
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  silent.rate = 2;
  window.speechSynthesis.speak(silent);
  await new Promise(r => setTimeout(r, 800));
  window.speechSynthesis.cancel();
}

function getBestVoice(langCode) {
  const prefix = langCode.split('-')[0];
  return (
    _voices.find(v => v.lang === langCode) ||
    _voices.find(v => v.lang.toLowerCase().startsWith(prefix)) ||
    _voices.find(v => v.lang.startsWith('en')) ||
    _voices[0] ||
    null
  );
}

function speakOne(text, langCode) {
  return new Promise((resolve) => {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    const voice = getBestVoice(langCode);
    if (voice) { utt.voice = voice; utt.lang = voice.lang; }
    else utt.lang = langCode;
    utt.rate = 0.82;
    utt.pitch = 1.0;
    utt.volume = 1.0;

    const keepAlive = setInterval(() => {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    }, 250);

    utt.onend = () => { clearInterval(keepAlive); resolve(); };
    utt.onerror = () => { clearInterval(keepAlive); resolve(); };
    window.speechSynthesis.speak(utt);
  });
}

export async function speakBilingual(tamilText, englishText) {
  if (!('speechSynthesis' in window)) return;
  if (!_ready) await loadVoices();
  await speakOne(tamilText, 'ta-IN');
  await new Promise(r => setTimeout(r, 500));
  await speakOne(englishText, 'en-IN');
}