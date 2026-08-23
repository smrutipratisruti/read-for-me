document.getElementById("playBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || tab.url.startsWith("chrome://") || tab.url.startsWith("edge://")) {
    alert("Please navigate to a regular webpage first.");
    return;
  }

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.speechSynthesis.cancel();

      // 1. Get highlighted text or extract readable elements
      let text = window.getSelection().toString().trim();
      if (!text) {
        const elements = document.querySelectorAll("article p, article h1, article h2, article h3, main p, p, h2, h3");
        let combined = "";
        elements.forEach((el) => {
          if (el.offsetParent !== null && !el.closest("nav, aside, footer, header")) {
            const t = el.innerText.trim();
            if (t) combined += t + ". ";
          }
        });
        text = combined.trim();
      }

      if (!text) {
        alert("No readable text found. Highlight text to listen.");
        return;
      }

      // 2. Play speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  });
});

document.getElementById("pauseBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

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
  if (!tab?.id) return;

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.speechSynthesis.cancel();
    }
  });
});