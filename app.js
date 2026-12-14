const chat = document.getElementById('chat');
const input = document.getElementById('messageInput');
const welcome = document.getElementById('welcome');
const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const previewImg = document.getElementById('previewImg');
let selectedPhoto = null;
let deferredPrompt = null;

function addMessage(role, text, imageUrl) {
  welcome.style.display = 'none';
  const node = document.createElement('div');
  node.className = `message ${role}`;
  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl; img.alt = 'Uploaded photo';
    node.appendChild(img);
  }
  const body = document.createElement('div');
  body.textContent = text;
  node.appendChild(body);
  chat.appendChild(node);
  node.scrollIntoView({behavior:'smooth',block:'end'});
}

function replyPrototype(text, hasPhoto) {
  const answer = hasPhoto
    ? 'Photo mil gayi! 😊 Abhi SPYRA AI prototype mode mein hai, isliye photo ko analyse nahi kar sakta. AI connection add karne ke baad main photo samajh kar jawab de paunga.'
    : `Tumne poocha: “${text}”\n\nMain SPYRA AI ka prototype hoon. Abhi chat screen, voice input aur photo selection ka demo kaam karta hai. Asli AI jawab ke liye baad mein secure AI service connect karni hogi.`;
  setTimeout(() => addMessage('assistant', answer), 350);
}

function sendMessage(prefill) {
  const text = (prefill ?? input.value).trim();
  if (!text && !selectedPhoto) return;
  const photo = selectedPhoto;
  addMessage('user', text || 'Please look at this photo.', photo);
  input.value = ''; input.style.height = 'auto';
  selectedPhoto = null; photoPreview.hidden = true; previewImg.src = '';
  replyPrototype(text, !!photo);
}
document.getElementById('sendBtn').addEventListener('click', () => sendMessage());
input.addEventListener('keydown', e => { if(e.key === 'Enter' && !e.shiftKey){e.preventDefault();sendMessage();}});
input.addEventListener('input', () => { input.style.height='auto'; input.style.height=Math.min(input.scrollHeight,120)+'px'; });
document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => sendMessage(b.dataset.prompt)));
document.getElementById('photoBtn').addEventListener('click', () => photoInput.click());
photoInput.addEventListener('change', () => {
  const file = photoInput.files?.[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = () => { selectedPhoto = reader.result; previewImg.src = selectedPhoto; photoPreview.hidden = false; };
  reader.readAsDataURL(file);
});
document.getElementById('removePhoto').addEventListener('click', () => {selectedPhoto=null;photoPreview.hidden=true;previewImg.src='';photoInput.value='';});

document.getElementById('micBtn').addEventListener('click', () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { addMessage('assistant','Is browser mein voice typing supported nahi hai. Keyboard ka microphone use karke bol sakte ho.'); return; }
  const recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN'; recognition.interimResults = false;
  recognition.onresult = e => { input.value += (input.value ? ' ' : '') + e.results[0][0].transcript; input.focus(); };
  recognition.onerror = () => addMessage('assistant','Voice input nahi chal paya. Microphone permission check karo.');
  recognition.start();
});

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt=e; document.getElementById('installBtn').hidden=false; });
document.getElementById('installBtn').addEventListener('click', async () => {
  if(!deferredPrompt) return;
  deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null;
  document.getElementById('installBtn').hidden=true;
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{}));
