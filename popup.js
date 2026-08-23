document.getElementById("playBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: startSpeech
  });
});

document.getElementById("pauseBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      if (window.speechSynthesis.speaking) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        } else {
          window.speechSynthesis.pause();
        }
      }
    }
  });
});

document.getElementById("stopBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.speechSynthesis.cancel();
    }
  });
});

function startSpeech() {
  window.speechSynthesis.cancel();

  // 1. If text is highlighted/selected, read that first
  const selectedText = window.getSelection().toString().trim();
  if (selectedText.length > 0) {
    const utterance = new SpeechSynthesisUtterance(selectedText);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
    return;
  }

  // 2. Otherwise, extract readable elements sequentially (ignoring sidebars/navs)
  const readableElements = document.querySelectorAll("article p, article h1, article h2, article h3, main p, main h1, main h2, main h3, p, h2, h3");
  
  let combinedText = "";
  readableElements.forEach((el) => {
    // Avoid reading hidden elements, sidebars, or headers/footers
    if (el.offsetParent !== null && !el.closest("nav, aside, footer, header")) {
      const text = el.innerText.trim();
      if (text) {
        combinedText += text + ". ";
      }
    }
  });

  if (combinedText.trim().length === 0) {
    alert("No readable text found on this page.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(combinedText);
  utterance.rate = 1.0;
  window.speechSynthesis.speak(utterance);
}