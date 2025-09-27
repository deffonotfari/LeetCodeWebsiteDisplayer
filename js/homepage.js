const phrases = [
    "very easy...",
    "very convenient...",
    "at one step...."
  ];
  
  let currentPhrase = 0;
  let currentChar = 0;
  const typedText = document.getElementById("typed-text");
  const cursor = document.getElementById("cursor");
  
  function type() {
    if (currentChar < phrases[currentPhrase].length) {
      typedText.textContent += phrases[currentPhrase].charAt(currentChar);
      currentChar++;
      setTimeout(type, 100);
    } else {
      setTimeout(erase, 1500);
    }
  }
  
  function erase() {
    if (currentChar > 0) {
      typedText.textContent = phrases[currentPhrase].substring(0, currentChar - 1);
      currentChar--;
      setTimeout(erase, 50);
    } else {
      currentPhrase = (currentPhrase + 1) % phrases.length;
      setTimeout(type, 500);
    }
  }
  
  document.addEventListener("DOMContentLoaded", () => {
    type();
  });
  