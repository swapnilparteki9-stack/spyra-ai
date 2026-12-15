const chat = document.getElementById('chat');
const input = document.getElementById('messageInput');
const welcome = document.getElementById('welcome');
const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const previewImg = document.getElementById('previewImg');

let selectedPhoto = null;
let deferredPrompt = null;

const API_URL =
  'https://spyra-ai-brain.swapnilparteki9.workers.dev';

function addMessage(role, text, imageUrl) {
  welcome.style.display = 'none';

  const node = document.createElement('div');
  node.className = `message ${role}`;

  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = 'Uploaded photo';
    node.appendChild(img);
  }

  const body = document.createElement('div');
  body.textContent = text;
  node.appendChild(body);

  chat.appendChild(node);
  node.scrollIntoView({
    behavior: 'smooth',
    block: 'end'
  });

  return node;
}

async function replyPrototype(text, hasPhoto) {
  if (hasPhoto) {
    addMessage(
      'assistant',
      'Photo upload ho gaya! Lekin photo analysis abhi connect nahi hua hai. 😊'
    );
    return;
  }

  const loading = addMessage(
    'assistant',
    'SPYRA AI soch raha hai... ✨'
  );

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain'
      },
      body: JSON.stringify({
        message: text
      })
    });

    const data = await response.json();

    loading.remove();

    if (!response.ok) {
      throw new Error(data.error || 'AI connection failed');
    }

    addMessage(
      'assistant',
      data.reply || 'Mujhe jawab nahi mila.'
    );

  } catch (error) {
    loading.remove();

    addMessage(
      'assistant',
      'Maaf karna! SPYRA AI se connection nahi ho pa raha. Cloudflare Worker check karo. ❤️'
    );

    console.error(error);
  }
}

function sendMessage(prefill) {
  const text = (prefill ?? input.value).trim();

  if (!text && !selectedPhoto) return;

  const photo = selectedPhoto;

  addMessage(
    'user',
    text || 'Please look at this photo.',
    photo
  );

  input.value = '';
  input.style.height = 'auto';

  selectedPhoto = null;
  photoPreview.hidden = true;
  previewImg.src = '';
  photoInput.value = '';

  replyPrototype(text, !!photo);
}

document.getElementById('sendBtn')
  .addEventListener('click', () => sendMessage());

input.addEventListener('keydown', event => {
  if (
    event.key === 'Enter' &&
    !event.shiftKey
  ) {
    event.preventDefault();
    sendMessage();
  }
});

input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height =
    Math.min(input.scrollHeight, 120) + 'px';
});

document.querySelectorAll('.chip').forEach(button => {
  button.addEventListener('click', () => {
    sendMessage(button.dataset.prompt);
  });
});

document.getElementById('photoBtn')
  .addEventListener('click', () => {
    photoInput.click();
  });

photoInput.addEventListener('change', () => {
  const file = photoInput.files?.[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    selectedPhoto = reader.result;
    previewImg.src = selectedPhoto;
    photoPreview.hidden = false;
  };

  reader.readAsDataURL(file);
});

document.getElementById('removePhoto')
  .addEventListener('click', () => {
    selectedPhoto = null;
    photoPreview.hidden = true;
    previewImg.src = '';
    photoInput.value = '';
  });

document.getElementById('micBtn')
  .addEventListener('click', () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      addMessage(
        'assistant',
        'Voice typing supported nahi hai. Keyboard microphone use karo.'
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = 'hi-IN';
    recognition.interimResults = false;

    recognition.onresult = event => {
      input.value +=
        (input.value ? ' ' : '') +
        event.results[0][0].transcript;

      input.focus();
    };

    recognition.onerror = () => {
      addMessage(
        'assistant',
        'Microphone permission check karo.'
      );
    };

    recognition.start();
  });

window.addEventListener(
  'beforeinstallprompt',
  event => {
    event.preventDefault();
    deferredPrompt = event;

    document.getElementById('installBtn').hidden = false;
  }
);

document.getElementById('installBtn')
  .addEventListener('click', async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();

    await deferredPrompt.userChoice;

    deferredPrompt = null;

    document.getElementById('installBtn').hidden = true;
  });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch(error => console.log(error));
  });
}
