// Personalize the names, local photo paths, memory captions, and finale message here.
const CONFIG = {
  characters: {
    girl: "Mia",
    boy: "Noah",
    heads: {
      enabled: false,
      girlImage: "assets/her-face.png",
      boyImage: "assets/my-face.png",
    },
  },
  audio: {
    defaultStyle: "calm",
    defaultVolume: 1.1,
    maxVolume: 1.8,
    autoTransitionSeconds: 0.35,
    // Every style and effect is synthesized locally with the Web Audio API.
    styles: [
      {
        id: "calm",
        name: "Calm",
        mode: "chords",
        stepMs: 4000,
        chords: [
          [174.61, 220.0, 261.63, 329.63],
          [164.81, 196.0, 246.94, 293.66],
          [146.83, 174.61, 220.0, 261.63],
          [130.81, 164.81, 196.0, 246.94],
        ],
        oscillatorType: "sine",
        attackSeconds: 0.8,
        releaseSeconds: 3.8,
        gain: 0.045,
      },
      {
        id: "dreamy",
        name: "Dreamy",
        mode: "arpeggio",
        stepMs: 760,
        notes: [
          261.63, 329.63, 392.0, 493.88, 392.0, 329.63,
          293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
        ],
        oscillatorType: "triangle",
        attackSeconds: 0.025,
        releaseSeconds: 0.62,
        gain: 0.04,
      },
      {
        id: "upbeat",
        name: "Upbeat",
        mode: "arpeggio",
        stepMs: 430,
        notes: [
          261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
          293.66, 369.99, 440.0, 587.33, 440.0, 369.99,
        ],
        oscillatorType: "triangle",
        attackSeconds: 0.012,
        releaseSeconds: 0.34,
        gain: 0.036,
      },
    ],
    effects: {
      jump: {
        oscillatorType: "sine",
        gain: 0.07,
        attackSeconds: 0.012,
        notes: [{
          frequency: 330.0,
          endFrequency: 520.0,
          delaySeconds: 0,
          durationSeconds: 0.16,
        }],
      },
      collect: {
        oscillatorType: "sine",
        gain: 0.075,
        attackSeconds: 0.012,
        notes: [
          { frequency: 659.25, delaySeconds: 0, durationSeconds: 0.17 },
          { frequency: 880.0, delaySeconds: 0.075, durationSeconds: 0.19 },
        ],
      },
      memory: {
        oscillatorType: "sine",
        gain: 0.07,
        attackSeconds: 0.025,
        notes: [
          { frequency: 523.25, delaySeconds: 0, durationSeconds: 0.28 },
          { frequency: 659.25, delaySeconds: 0.13, durationSeconds: 0.32 },
          { frequency: 783.99, delaySeconds: 0.29, durationSeconds: 0.42 },
        ],
      },
      finale: {
        oscillatorType: "triangle",
        gain: 0.065,
        attackSeconds: 0.018,
        notes: [
          { frequency: 523.25, delaySeconds: 0, durationSeconds: 0.22 },
          { frequency: 659.25, delaySeconds: 0.1, durationSeconds: 0.24 },
          { frequency: 783.99, delaySeconds: 0.21, durationSeconds: 0.26 },
          { frequency: 1046.5, delaySeconds: 0.32, durationSeconds: 0.28 },
          { frequency: 1318.51, delaySeconds: 0.45, durationSeconds: 0.5 },
        ],
      },
    },
  },
  // Hang these local photos like dim, softly blurred Polaroids along the fairy-light strings.
  // Add or remove entries freely; the drawn sunset Polaroids are the built-in fallback.
  BACKGROUND_PHOTOS: [
    { image: "assets/memory-02.jpg", label: "A favorite day together" },
    { image: "assets/memory-01.jpg", label: "A cozy little coffee stop" },
    { image: "assets/memory-03.jpg", label: "A day worth celebrating" },
    { image: "assets/memory-04.jpg", label: "A little moment, just us" },
    { image: "assets/memory-05.jpg", label: "Out under the evening lights" },
  ],
  memories: [
    {
      image: "assets/memory-01.jpg",
      date: "September 25, 2026",
      title: "A little coffee date",
      caption: "The simplest afternoons become my favorites when they are spent with you.",
    },
    {
      image: "assets/memory-02.jpg",
      date: "October 9, 2026",
      title: "Right where I belong",
      caption: "A hug from you can make the whole world feel softer.",
    },
    {
      image: "assets/memory-03.jpg",
      date: "July 30, 2026",
      title: "Our kind of celebration",
      caption: "Every little thing is more fun when you are by my side.",
    },
    {
      image: "assets/memory-04.jpg",
      date: "December 6, 2026",
      title: "My favorite view",
      caption: "Some moments say everything without needing a single word.",
    },
    {
      image: "assets/memory-05.jpg",
      date: "September 26, 2026",
      title: "One more little adventure",
      caption: "Here is to all the ordinary days that turn into our favorite stories.",
    },
  ],
  loveNote:
    "Thank you for making every step of the way feel like home.\nI would choose you in every version of this story.",
};

(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const startScreen = document.getElementById("start-screen");
  const memoryScreen = document.getElementById("memory-screen");
  const finaleScreen = document.getElementById("finale-screen");
  const touchControls = document.getElementById("touch-controls");
  const memoryPhoto = document.getElementById("memory-photo");
  const memoryPhotoFallback = document.getElementById("memory-photo-fallback");
  const audioButton = document.getElementById("audio-toggle");
  const musicStyleSelect = document.getElementById("music-style-select");
  const musicVolumeControl = document.getElementById("music-volume");
  const musicVolumeValue = document.getElementById("music-volume-value");
  const progress = document.getElementById("heart-progress");
  const progressFill = document.getElementById("heart-progress-fill");
  const memoryCount = document.getElementById("memory-count");
  const announcement = document.getElementById("game-announcement");
  const startButton = document.getElementById("start-button");
  const continueButton = document.getElementById("continue-button");
  const replayButton = document.getElementById("replay-button");

  const BASE_HEIGHT = 720;
  const PLAYER_WIDTH = 36;
  const PLAYER_HEIGHT = 58;
  const HEART_TOTAL = 8;
  const WORLD_END = 3450;
  const platforms = [
    { x: 0, width: 270, height: 0.79 },
    { x: 335, width: 190, height: 0.67 },
    { x: 600, width: 210, height: 0.77 },
    { x: 890, width: 190, height: 0.64 },
    { x: 1160, width: 210, height: 0.74 },
    { x: 1450, width: 200, height: 0.61 },
    { x: 1725, width: 220, height: 0.73 },
    { x: 2020, width: 205, height: 0.63 },
    { x: 2310, width: 215, height: 0.75 },
    { x: 2605, width: 220, height: 0.64 },
    { x: 2910, width: 390, height: 0.73 },
  ];
  const orbPlatforms = [1, 3, 5, 7, 9];
  const heartPlacements = [
    { platform: 0, offset: 0.72, lift: 54 },
    { platform: 1, offset: 0.25, lift: 46 },
    { platform: 2, offset: 0.72, lift: 54 },
    { platform: 3, offset: 0.78, lift: 48 },
    { platform: 4, offset: 0.26, lift: 56 },
    { platform: 6, offset: 0.7, lift: 50 },
    { platform: 8, offset: 0.22, lift: 54 },
    { platform: 10, offset: 0.78, lift: 58 },
  ];
  const backgroundFrames = [260, 810, 1370, 1910, 2460, 3030];
  const input = { left: false, right: false, jump: false };
  const imageCache = new Map();
  const photoFallbackColors = ["#f1aac0", "#f0ca91", "#d9bce2", "#a9cdb9", "#f2c5a5"];
  let phase = "start";
  let width = 0;
  let height = 0;
  let scale = 1;
  let cameraX = 0;
  let lastTime = 0;
  let ambientTime = 0;
  let jumpQueued = false;
  let jumpBuffer = 0;
  let coyoteTimer = 0;
  let collectedMemories = 0;
  let collectedHearts = 0;
  let lastSafePlatform = 0;
  let activeMemoryIndex = -1;
  let musicMuted = false;
  let musicRequested = false;
  let musicUnavailable = false;
  let musicStatus = "";
  let musicStartPending = false;
  let musicPaused = false;
  let musicStyleId = CONFIG.audio.defaultStyle;
  let playingMusicStyleId = CONFIG.audio.defaultStyle;
  let audioVolume = CONFIG.audio.defaultVolume;
  let audioContext = null;
  let masterGain = null;
  let musicGain = null;
  let musicGainLevel = 1;
  let effectsGain = null;
  let musicTimer = null;
  let musicStepIndex = 0;
  let pendingAutoStyleId = null;
  let pendingAutoNoteScheduled = false;
  const activeMusicOscillators = new Set();
  const activeEffectOscillators = new Set();
  let confettiBuilt = false;

  const player = {
    x: 70,
    y: 0,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    runTime: 0,
  };
  const hearts = heartPlacements.map((placement) => ({ ...placement, collected: false }));
  const orbs = orbPlatforms.map((platform, index) => ({ platform, index, collected: false }));
  const particles = [];

  function loadImage(src) {
    if (!src || imageCache.has(src)) return imageCache.get(src) || null;

    const image = new Image();
    const record = { image, loaded: false, failed: false };
    image.addEventListener("load", () => {
      record.loaded = true;
    });
    image.addEventListener("error", () => {
      record.failed = true;
    });
    image.src = src;
    imageCache.set(src, record);
    return record;
  }

  for (const photo of CONFIG.BACKGROUND_PHOTOS) loadImage(photo.image);
  for (const memory of CONFIG.memories) loadImage(memory.image);
  if (CONFIG.characters.heads.enabled) {
    loadImage(CONFIG.characters.heads.girlImage);
    loadImage(CONFIG.characters.heads.boyImage);
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const previousHeight = height;
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    scale = Math.max(0.72, Math.min(1.12, height / BASE_HEIGHT));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (player.y === 0) placeAtCheckpoint(false);
    else if (previousHeight > 0) {
      const verticalRatio = height / previousHeight;
      player.y *= verticalRatio;
      player.vy *= verticalRatio;
    }
    cameraX = clamp(player.x - width * 0.34, 0, WORLD_END - width);
    lastTime = 0;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function platformTop(platform) {
    return platform.height * height;
  }

  function worldToScreenX(value) {
    return value - cameraX;
  }

  function initializeParticles() {
    particles.length = 0;
    for (let index = 0; index < 38; index += 1) {
      particles.push({
        x: Math.random() * Math.max(width, 1),
        y: Math.random() * Math.max(height, 1),
        size: 1.3 + Math.random() * 3.6,
        speed: 5 + Math.random() * 15,
        sway: Math.random() * Math.PI * 2,
        heart: Math.random() < 0.18,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
  }

  function placeAtCheckpoint(updateCamera = true) {
    const platform = platforms[lastSafePlatform] || platforms[0];
    player.x = platform.x + Math.min(platform.width * 0.3, 80);
    player.y = platformTop(platform) - PLAYER_HEIGHT * scale;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    coyoteTimer = 0.18;
    if (updateCamera) cameraX = clamp(player.x - width * 0.34, 0, WORLD_END - width);
  }

  function updateHud() {
    const percent = (collectedHearts / HEART_TOTAL) * 100;
    progressFill.style.width = `${percent}%`;
    progress.setAttribute("aria-valuenow", String(collectedHearts));
    memoryCount.textContent = `${collectedMemories}/5`;
  }

  function setPhase(nextPhase) {
    phase = nextPhase;
    startScreen.hidden = nextPhase !== "start";
    memoryScreen.hidden = nextPhase !== "memory";
    finaleScreen.hidden = nextPhase !== "win";
    touchControls.inert = nextPhase !== "playing";
  }

  function getMusicStyle(styleId = playingMusicStyleId) {
    return CONFIG.audio.styles.find((style) => style.id === styleId);
  }

  function ensureAudioContext() {
    if (audioContext && audioContext.state !== "closed") return true;

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      musicUnavailable = true;
      musicStatus = "Web Audio is not supported in this browser";
      return false;
    }

    let createdContext = null;
    try {
      createdContext = new AudioContextConstructor();
      const output = createdContext.createGain();
      const musicOutput = createdContext.createGain();
      const effectsOutput = createdContext.createGain();
      const compressor = createdContext.createDynamicsCompressor();
      output.gain.value = 0;
      musicOutput.gain.value = 1;
      effectsOutput.gain.value = 1;
      compressor.threshold.value = -8;
      compressor.knee.value = 6;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.18;
      musicOutput.connect(output);
      effectsOutput.connect(output);
      output.connect(compressor);
      compressor.connect(createdContext.destination);
      audioContext = createdContext;
      masterGain = output;
      musicGain = musicOutput;
      musicGainLevel = 1;
      effectsGain = effectsOutput;
      musicUnavailable = false;
      musicStatus = "";
      return true;
    } catch (error) {
      if (createdContext && createdContext.state !== "closed") {
        createdContext.close().catch((closeError) => {
          console.error("Could not close the failed audio context", closeError);
        });
      }
      audioContext = null;
      masterGain = null;
      musicGain = null;
      effectsGain = null;
      musicUnavailable = true;
      musicStatus = "Web Audio could not be initialized";
      console.error(musicStatus, error);
      return false;
    }
  }

  function scheduleVoice({
    frequency,
    endFrequency,
    startTime,
    durationSeconds,
    oscillatorType,
    attackSeconds,
    releaseSeconds,
    gain,
    destination,
    activeVoices,
  }) {
    if (!audioContext || !destination || durationSeconds <= 0 || gain <= 0) return;

    const oscillator = audioContext.createOscillator();
    const voiceGain = audioContext.createGain();
    const endTime = startTime + durationSeconds;
    oscillator.type = oscillatorType;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, endTime);
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.exponentialRampToValueAtTime(gain, startTime + attackSeconds);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, Math.min(endTime, startTime + releaseSeconds));
    oscillator.connect(voiceGain);
    voiceGain.connect(destination);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      voiceGain.disconnect();
      activeVoices.delete(oscillator);
    }, { once: true });
    activeVoices.add(oscillator);
    oscillator.start(startTime);
    oscillator.stop(endTime);
  }

  function scheduleMusicStep() {
    if (musicMuted || !audioContext || !musicGain || audioContext.state !== "running") return;

    let style = getMusicStyle();
    if (!style) return;
    const phraseLength = style.mode === "chords" ? style.chords.length : style.notes.length;
    let changedStyle = false;
    if (musicStyleId === "auto" && musicStepIndex >= phraseLength) {
      const currentIndex = CONFIG.audio.styles.findIndex((candidate) => candidate.id === playingMusicStyleId);
      playingMusicStyleId = pendingAutoStyleId
        || CONFIG.audio.styles[(currentIndex + 1) % CONFIG.audio.styles.length].id;
      musicStepIndex = pendingAutoNoteScheduled ? 1 : 0;
      pendingAutoStyleId = null;
      pendingAutoNoteScheduled = false;
      style = getMusicStyle();
      changedStyle = true;

      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }

      const now = audioContext.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGainLevel, now);
      musicGain.gain.linearRampToValueAtTime(1, now + CONFIG.audio.autoTransitionSeconds);
      musicGainLevel = 1;
    }

    const notes = style.mode === "chords"
      ? style.chords[musicStepIndex % style.chords.length]
      : [style.notes[musicStepIndex % style.notes.length]];
    const startTime = audioContext.currentTime;
    const stepDuration = style.stepMs / 1000;
    const isLastStep = musicStyleId === "auto" && musicStepIndex === phraseLength - 1;
    if (isLastStep) {
      const nextStyleIndex = CONFIG.audio.styles.findIndex((candidate) => candidate.id === playingMusicStyleId);
      const nextStyle = CONFIG.audio.styles[(nextStyleIndex + 1) % CONFIG.audio.styles.length];
      const transitionSeconds = CONFIG.audio.autoTransitionSeconds;
      const fadeStart = startTime + Math.max(0, stepDuration - transitionSeconds);
      const currentGain = musicGainLevel;
      const nextNotes = nextStyle.mode === "chords" ? nextStyle.chords[0] : [nextStyle.notes[0]];
      musicGain.gain.cancelScheduledValues(startTime);
      musicGain.gain.setValueAtTime(currentGain, startTime);
      musicGainLevel = currentGain * 0.65;
      musicGain.gain.linearRampToValueAtTime(musicGainLevel, fadeStart + transitionSeconds);
      pendingAutoStyleId = nextStyle.id;
      pendingAutoNoteScheduled = true;
      for (const frequency of nextNotes) {
        scheduleVoice({
          frequency,
          startTime: fadeStart,
          durationSeconds: transitionSeconds + 0.15,
          oscillatorType: nextStyle.oscillatorType,
          attackSeconds: Math.min(nextStyle.attackSeconds, transitionSeconds * 0.5),
          releaseSeconds: transitionSeconds + 0.15,
          gain: nextStyle.gain,
          destination: musicGain,
          activeVoices: activeMusicOscillators,
        });
      }
    }
    musicStepIndex += 1;

    for (const frequency of notes) {
      scheduleVoice({
        frequency,
        startTime,
        durationSeconds: stepDuration,
        oscillatorType: style.oscillatorType,
        attackSeconds: style.attackSeconds,
        releaseSeconds: style.releaseSeconds,
        gain: style.gain,
        destination: musicGain,
        activeVoices: activeMusicOscillators,
      });
    }

    if (changedStyle) musicTimer = window.setInterval(scheduleMusicStep, style.stepMs);
  }

  function playGameSound(name) {
    const effect = CONFIG.audio.effects[name];
    if (
      musicMuted
      || audioVolume === 0
      || !effect
      || !audioContext
      || !effectsGain
      || audioContext.state !== "running"
    ) return;

    const startTime = audioContext.currentTime;
    for (const note of effect.notes) {
      scheduleVoice({
        frequency: note.frequency,
        endFrequency: note.endFrequency,
        startTime: startTime + note.delaySeconds,
        durationSeconds: note.durationSeconds,
        oscillatorType: effect.oscillatorType,
        attackSeconds: effect.attackSeconds,
        releaseSeconds: note.durationSeconds,
        gain: effect.gain,
        destination: effectsGain,
        activeVoices: activeEffectOscillators,
      });
    }
  }

  function stopAudioPlayback({ resetProgress = false, silence = true } = {}) {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }

    if (audioContext && masterGain) {
      const now = audioContext.currentTime;
      for (const oscillator of activeMusicOscillators) oscillator.stop(now);
      for (const oscillator of activeEffectOscillators) oscillator.stop(now);
      if (silence) {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(0, now);
      }
    }

    if (resetProgress) {
      musicStepIndex = 0;
      pendingAutoStyleId = null;
    }
    pendingAutoNoteScheduled = false;
  }

  async function startAudioFromGesture() {
    if (musicMuted || musicUnavailable || musicStartPending || musicPaused) return;
    musicRequested = true;
    musicStartPending = true;

    try {
      if (!ensureAudioContext()) return;
      if (audioContext.state !== "running") await audioContext.resume();
      if (musicMuted) return;
      if (audioContext.state !== "running") {
        musicStatus = "Tap the music button to allow audio";
        return;
      }
      if (musicTimer !== null) return;
      const style = getMusicStyle();
      if (!style) {
        musicStatus = "Choose an available music style";
        return;
      }

      const now = audioContext.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(audioVolume, now + 0.25);
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGainLevel, now);
      musicGain.gain.linearRampToValueAtTime(1, now + 0.25);
      musicGainLevel = 1;
      musicStatus = "";
      scheduleMusicStep();
      musicTimer = window.setInterval(scheduleMusicStep, style.stepMs);
    } catch (error) {
      musicStatus = "Tap the music button to allow audio";
      console.error(musicStatus, error);
    } finally {
      musicStartPending = false;
      updateAudioButton();
    }
  }

  function updateAudioButton() {
    audioButton.setAttribute("aria-pressed", String(musicMuted));
    audioButton.setAttribute("aria-label", musicMuted ? "Unmute game audio" : "Mute game audio");
    audioButton.title = musicUnavailable
      ? musicStatus
      : musicMuted
        ? "Turn music and sounds on"
        : musicStatus || "Mute music and sounds";
    audioButton.classList.toggle("music-unavailable", musicUnavailable);
  }

  function changeMusicStyle(styleId) {
    const isAuto = styleId === "auto";
    const style = isAuto
      ? getMusicStyle()
      : CONFIG.audio.styles.find((candidate) => candidate.id === styleId);
    if ((!style && !isAuto) || styleId === musicStyleId) return;

    musicStyleId = styleId;
    if (!isAuto) playingMusicStyleId = styleId;
    musicStepIndex = 0;
    announcement.textContent = isAuto
      ? `Auto music mode selected. Calm, Dreamy, and Upbeat will take turns.`
      : `${style.name} music selected.`;
    if (musicRequested && !musicMuted && !musicPaused && phase !== "start") {
      stopAudioPlayback({ resetProgress: true, silence: false });
      startAudioFromGesture();
    }
  }

  function setAudioVolume(value) {
    audioVolume = clamp(Number(value) / 100, 0, CONFIG.audio.maxVolume);
    musicVolumeValue.value = `${Math.round(audioVolume * 100)}%`;
    if (!masterGain || musicMuted || !audioContext || audioContext.state !== "running") return;

    const now = audioContext.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(audioVolume, now + 0.04);
  }

  function beginGame() {
    if (phase !== "start") return;
    setPhase("playing");
    startAudioFromGesture();
    announcement.textContent = `${CONFIG.characters.girl} is off to find ${CONFIG.characters.boy}. Collect all five glowing memories.`;
    canvas.focus({ preventScroll: true });
  }

  function showMemory(index) {
    const memory = CONFIG.memories[index];
    if (!memory) return;

    musicPaused = musicTimer !== null;
    if (musicPaused) stopAudioPlayback({ silence: false });
    playGameSound("memory");
    input.left = false;
    input.right = false;
    input.jump = false;
    jumpQueued = false;
    activeMemoryIndex = index;
    document.getElementById("memory-date").textContent = memory.date;
    document.getElementById("memory-title").textContent = memory.title;
    document.getElementById("memory-caption").textContent = memory.caption;
    memoryPhoto.alt = memory.title;
    memoryPhoto.hidden = true;
    memoryPhotoFallback.hidden = false;
    memoryPhoto.onload = () => {
      memoryPhoto.hidden = false;
      memoryPhotoFallback.hidden = true;
    };
    memoryPhoto.onerror = () => {
      memoryPhoto.hidden = true;
      memoryPhotoFallback.hidden = false;
    };
    memoryPhoto.src = memory.image;
    setPhase("memory");
    updateHud();
    announcement.textContent = `Memory ${index + 1} of 5: ${memory.title}.`;
    window.setTimeout(() => continueButton.focus(), 0);
  }

  function continueGame() {
    if (phase !== "memory") return;
    const resumeMusic = musicPaused && !musicMuted;
    musicPaused = false;
    setPhase("playing");
    announcement.textContent = "Memory saved. Keep going!";
    activeMemoryIndex = -1;
    if (resumeMusic) startAudioFromGesture();
    canvas.focus({ preventScroll: true });
  }

  function createConfetti() {
    if (confettiBuilt) return;
    const confetti = document.getElementById("confetti");
    const colors = ["#f2a4b9", "#f7cf80", "#c5a9df", "#91c5a8", "#fff3d4"];
    for (let index = 0; index < 42; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[index % colors.length];
      piece.style.setProperty("--fall-time", `${2.8 + Math.random() * 2.4}s`);
      piece.style.setProperty("--fall-delay", `${Math.random() * 2.5}s`);
      piece.style.setProperty("--drift", `${-60 + Math.random() * 120}px`);
      confetti.append(piece);
    }
    confettiBuilt = true;
  }

  function winGame() {
    if (phase !== "playing") return;
    playGameSound("finale");
    setPhase("win");
    document.getElementById("finale-copy").textContent = CONFIG.loveNote;
    createConfetti();
    announcement.textContent = `You reached ${CONFIG.characters.boy}. Happy ever after!`;
    window.setTimeout(() => replayButton.focus(), 0);
  }

  function resetGame() {
    const restartMusic = musicRequested && !musicMuted && !musicUnavailable;
    stopAudioPlayback({ resetProgress: true });
    if (musicStyleId === "auto") playingMusicStyleId = CONFIG.audio.defaultStyle;
    musicPaused = false;
    collectedHearts = 0;
    collectedMemories = 0;
    lastSafePlatform = 0;
    activeMemoryIndex = -1;
    for (const heart of hearts) heart.collected = false;
    for (const orb of orbs) orb.collected = false;
    placeAtCheckpoint(true);
    updateHud();
    setPhase("playing");
    if (restartMusic) startAudioFromGesture();
    announcement.textContent = "A new trip down Memory Lane begins.";
    canvas.focus({ preventScroll: true });
  }

  function setInput(name, pressed) {
    if (name === "jump" && pressed && !input.jump) jumpQueued = true;
    input[name] = pressed;
  }

  function updateGame(delta) {
    const playerHeight = PLAYER_HEIGHT * scale;
    const playerWidth = PLAYER_WIDTH * scale;
    const acceleration = 1900 * scale;
    const maxSpeed = 330 * scale;

    if (jumpQueued) jumpBuffer = 0.16;
    else jumpBuffer = Math.max(0, jumpBuffer - delta);
    jumpQueued = false;

    if (player.grounded) coyoteTimer = 0.18;
    else coyoteTimer = Math.max(0, coyoteTimer - delta);

    const direction = Number(input.right) - Number(input.left);
    if (direction !== 0) {
      player.vx += direction * acceleration * delta;
      player.facing = direction;
    } else {
      const drag = Math.min(Math.abs(player.vx), 1900 * scale * delta);
      player.vx -= Math.sign(player.vx) * drag;
    }
    player.vx = clamp(player.vx, -maxSpeed, maxSpeed);

    if (jumpBuffer > 0 && coyoteTimer > 0) {
      player.vy = -720 * scale;
      player.grounded = false;
      coyoteTimer = 0;
      jumpBuffer = 0;
      playGameSound("jump");
    }

    const oldBottom = player.y + playerHeight;
    player.x += player.vx * delta;
    player.x = clamp(player.x, 0, WORLD_END - playerWidth);
    player.vy += 1600 * scale * delta;
    player.y += player.vy * delta;
    player.grounded = false;

    if (player.vy >= 0) {
      for (let index = 0; index < platforms.length; index += 1) {
        const platform = platforms[index];
        const top = platformTop(platform);
        const overlaps = player.x + playerWidth > platform.x + 8
          && player.x < platform.x + platform.width - 8;
        if (overlaps && oldBottom <= top + 3 && player.y + playerHeight >= top) {
          player.y = top - playerHeight;
          player.vy = 0;
          player.grounded = true;
          lastSafePlatform = index;
          break;
        }
      }
    }

    if (Math.abs(player.vx) > 15) player.runTime += delta * Math.abs(player.vx) * 0.04;
    if (player.y > height + 160) {
      placeAtCheckpoint();
      announcement.textContent = "A soft landing back at your last safe island.";
    }

    for (const heart of hearts) {
      if (heart.collected) continue;
      const platform = platforms[heart.platform];
      const x = platform.x + platform.width * heart.offset;
      const y = platformTop(platform) - heart.lift * scale + Math.sin(ambientTime * 2.4 + heart.platform) * 5;
      if (touchesCollectible(x, y, 22 * scale)) {
        heart.collected = true;
        collectedHearts += 1;
        playGameSound("collect");
        updateHud();
        announcement.textContent = `A little treasure collected. ${collectedHearts} of ${HEART_TOTAL}.`;
      }
    }

    for (const orb of orbs) {
      if (orb.collected) continue;
      const platform = platforms[orb.platform];
      const x = platform.x + platform.width * 0.52;
      const y = platformTop(platform) - 68 * scale;
      if (touchesCollectible(x, y, 27 * scale)) {
        orb.collected = true;
        collectedMemories += 1;
        showMemory(orb.index);
        break;
      }
    }

    const finishX = platforms[platforms.length - 1].x + 270;
    if (player.x + playerWidth > finishX) winGame();

    const targetCamera = clamp(player.x - width * 0.34, 0, WORLD_END - width);
    cameraX += (targetCamera - cameraX) * Math.min(1, 7 * delta);
  }

  function touchesCollectible(x, y, radius) {
    const centerX = player.x + PLAYER_WIDTH * scale * 0.5;
    const centerY = player.y + PLAYER_HEIGHT * scale * 0.52;
    const dx = centerX - x;
    const dy = centerY - y;
    return dx * dx + dy * dy < (radius + 18 * scale) ** 2;
  }

  function updateAmbient(delta) {
    ambientTime += delta;
    for (const particle of particles) {
      particle.y -= particle.speed * delta;
      particle.x += Math.sin(ambientTime + particle.sway) * 7 * delta;
      if (particle.y < -12) {
        particle.y = height + 12;
        particle.x = Math.random() * width;
      }
      if (particle.x < -12) particle.x = width + 12;
      if (particle.x > width + 12) particle.x = -12;
    }
  }

  function roundedRect(x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCloud(x, y, size, alpha = 0.42) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fff6ee";
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.76, size * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(x - size * 0.34, y - size * 0.08, size * 0.35, size * 0.27, 0, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.03, y - size * 0.21, size * 0.43, size * 0.38, 0, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.4, y - size * 0.06, size * 0.32, size * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#dbb9e8");
    gradient.addColorStop(0.35, "#f3c1d1");
    gradient.addColorStop(0.72, "#fbd6aa");
    gradient.addColorStop(1, "#f8e5c4");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const sun = ctx.createRadialGradient(width * 0.73, height * 0.42, 3, width * 0.73, height * 0.42, height * 0.54);
    sun.addColorStop(0, "rgb(255 229 166 / 70%)");
    sun.addColorStop(0.42, "rgb(255 213 180 / 22%)");
    sun.addColorStop(1, "rgb(255 213 180 / 0%)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);

    drawCloud(width * 0.16 - cameraX * 0.06 % (width + 180), height * 0.29, 100, 0.38);
    drawCloud(width * 0.58 - cameraX * 0.035 % (width + 210), height * 0.48, 132, 0.34);
    drawCloud(width * 0.94 - cameraX * 0.05 % (width + 170), height * 0.2, 88, 0.38);

    ctx.save();
    ctx.globalAlpha = 0.45;
    for (let index = 0; index < 23; index += 1) {
      const x = (index * 137 + 41 - cameraX * 0.08) % (width + 30);
      const y = 28 + ((index * 71) % Math.max(100, height * 0.42));
      const twinkle = 0.65 + Math.sin(ambientTime * 2 + index) * 0.28;
      drawSparkle(x < 0 ? x + width + 30 : x, y, 3 + (index % 3), twinkle);
    }
    ctx.restore();
  }

  function drawSparkle(x, y, radius, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fff4c9";
    ctx.shadowColor = "#fff1bd";
    ctx.shadowBlur = radius * 3;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + radius * 0.16, y - radius * 0.16, x + radius, y);
    ctx.quadraticCurveTo(x + radius * 0.16, y + radius * 0.16, x, y + radius);
    ctx.quadraticCurveTo(x - radius * 0.16, y + radius * 0.16, x - radius, y);
    ctx.quadraticCurveTo(x - radius * 0.16, y - radius * 0.16, x, y - radius);
    ctx.fill();
    ctx.restore();
  }

  function drawFallbackPhoto(x, y, w, h, index) {
    const gradient = ctx.createLinearGradient(x, y, x, y + h);
    gradient.addColorStop(0, photoFallbackColors[index % photoFallbackColors.length]);
    gradient.addColorStop(1, "#ffe9b5");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgb(255 246 216 / 80%)";
    ctx.beginPath();
    ctx.arc(x + w * 0.76, y + h * 0.25, h * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgb(129 174 145 / 74%)";
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 1.05, w * 0.8, h * 0.48, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d97796";
    ctx.font = `${Math.max(14, h * 0.23)}px serif`;
    ctx.textAlign = "center";
    ctx.fillText("♥", x + w * 0.5, y + h * 0.72);
  }

  function drawPolaroid(photo, index, worldX, worldY, rotation) {
    const img = photo ? loadImage(photo.image) : null;
    const frameW = 142 * scale;
    const frameH = 127 * scale;
    const imageX = worldX + 8 * scale;
    const imageY = worldY + 8 * scale;
    const imageW = frameW - 16 * scale;
    const imageH = frameH - 34 * scale;

    ctx.save();
    ctx.translate(worldX + frameW / 2, worldY + frameH / 2);
    ctx.rotate(rotation);
    ctx.translate(-frameW / 2, -frameH / 2);
    ctx.shadowColor = "rgb(88 56 92 / 28%)";
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetY = 5 * scale;
    ctx.fillStyle = "rgb(255 251 239 / 90%)";
    roundedRect(0, 0, frameW, frameH, 3 * scale);
    ctx.fill();
    ctx.shadowColor = "transparent";

    const loadedImage = img && img.loaded;
    ctx.save();
    roundedRect(8 * scale, 8 * scale, imageW, imageH, 1.5 * scale);
    ctx.clip();
    if (loadedImage) {
      ctx.filter = "blur(0.35px) brightness(0.86) saturate(0.76)";
      drawCover(img.image, 8 * scale, 8 * scale, imageW, imageH);
      ctx.filter = "none";
      ctx.fillStyle = "rgb(67 48 73 / 12%)";
      ctx.fillRect(8 * scale, 8 * scale, imageW, imageH);
    } else {
      drawFallbackPhoto(8 * scale, 8 * scale, imageW, imageH, index);
    }
    ctx.restore();

    ctx.fillStyle = "rgb(118 83 105 / 72%)";
    ctx.font = `600 ${9 * scale}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(photo?.label || "a little memory", frameW / 2, frameH - 9 * scale, frameW - 14 * scale);
    ctx.restore();
  }

  function drawCover(record, x, y, w, h) {
    const image = record;
    const imageRatio = image.width / image.height;
    const targetRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = image.width;
    let sh = image.height;
    if (imageRatio > targetRatio) {
      sw = image.height * targetRatio;
      sx = (image.width - sw) / 2;
    } else {
      sh = image.width / targetRatio;
      sy = (image.height - sh) / 2;
    }
    ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
  }

  function drawBackgroundPhotos() {
    if (!CONFIG.BACKGROUND_PHOTOS.length) return;
    const farOffset = cameraX * 0.24;
    const frameY = height * 0.13;
    ctx.save();
    ctx.translate(-farOffset, 0);

    ctx.strokeStyle = "rgb(255 239 200 / 62%)";
    ctx.lineWidth = 1.5 * scale;
    ctx.shadowColor = "rgb(255 222 155 / 70%)";
    ctx.shadowBlur = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(20, height * 0.095);
    ctx.bezierCurveTo(420, height * 0.18, 700, height * 0.04, 1100, height * 0.12);
    ctx.bezierCurveTo(1510, height * 0.2, 1800, height * 0.055, 2260, height * 0.13);
    ctx.bezierCurveTo(2670, height * 0.2, 2960, height * 0.05, WORLD_END + 100, height * 0.115);
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let index = 0; index < 22; index += 1) {
      const x = 70 + index * 154;
      const y = height * 0.11 + Math.sin(index * 0.73) * height * 0.035;
      ctx.fillStyle = "#ffe5a7";
      ctx.shadowColor = "#ffda8b";
      ctx.shadowBlur = 11 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    backgroundFrames.forEach((worldX, index) => {
      const photo = CONFIG.BACKGROUND_PHOTOS[index % CONFIG.BACKGROUND_PHOTOS.length];
      const frameHeight = 142 * scale;
      const y = frameY + Math.sin(index * 1.6) * height * 0.025 + (index % 2) * 26 * scale;
      ctx.strokeStyle = "rgb(255 240 200 / 70%)";
      ctx.lineWidth = 1.2 * scale;
      ctx.beginPath();
      ctx.moveTo(worldX + 71 * scale, height * 0.105);
      ctx.lineTo(worldX + 71 * scale, y);
      ctx.stroke();
      drawPolaroid(photo, index, worldX, y, (index % 2 ? 1 : -1) * (0.035 + index * 0.002));
      void frameHeight;
    });
    ctx.restore();
  }

  function drawHeart(x, y, size, color = "#f27c9b", glow = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 18, size / 18);
    ctx.fillStyle = color;
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-3, 12, -16, 3, -15, -5);
    ctx.bezierCurveTo(-14, -14, -3, -15, 0, -7);
    ctx.bezierCurveTo(4, -15, 14, -13, 15, -5);
    ctx.bezierCurveTo(16, 3, 4, 12, 0, 15);
    ctx.fill();
    ctx.restore();
  }

  function drawStar(x, y, radius, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = "#ffe08a";
    ctx.strokeStyle = "rgb(207 147 73 / 70%)";
    ctx.lineWidth = 1;
    ctx.shadowColor = "#ffdf89";
    ctx.shadowBlur = radius * 1.3;
    ctx.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const r = point % 2 === 0 ? radius : radius * 0.44;
      const angle = -Math.PI / 2 + point * Math.PI / 5;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (point === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawOrb(orb) {
    const platform = platforms[orb.platform];
    const x = worldToScreenX(platform.x + platform.width * 0.52);
    const y = platformTop(platform) - 68 * scale;
    const pulse = 1 + Math.sin(ambientTime * 3.5 + orb.index) * 0.09;
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = "rgb(255 240 187 / 30%)";
    ctx.shadowColor = "#fff1b0";
    ctx.shadowBlur = 23 * scale;
    ctx.beginPath();
    ctx.arc(x, y, 22 * scale * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgb(255 255 238 / 92%)";
    ctx.beginPath();
    ctx.arc(x, y, 13 * scale * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawStar(x, y, 11 * scale, ambientTime * 0.4);
    drawSparkle(x - 18 * scale, y + 13 * scale, 3.5 * scale, 0.7);
  }

  function drawIsland(platform, index) {
    const x = worldToScreenX(platform.x);
    const y = platformTop(platform);
    const w = platform.width;
    if (x + w < -40 || x > width + 40) return;
    const depth = 46 * scale;

    ctx.save();
    ctx.shadowColor = "rgb(108 74 105 / 22%)";
    ctx.shadowBlur = 16 * scale;
    ctx.shadowOffsetY = 12 * scale;
    ctx.beginPath();
    ctx.moveTo(x + 10 * scale, y);
    ctx.lineTo(x + w - 10 * scale, y);
    ctx.quadraticCurveTo(x + w + 3 * scale, y + 12 * scale, x + w * 0.78, y + depth * 0.58);
    ctx.lineTo(x + w * 0.57, y + depth);
    ctx.lineTo(x + w * 0.36, y + depth * 0.72);
    ctx.lineTo(x + w * 0.18, y + depth * 0.96);
    ctx.quadraticCurveTo(x - 5 * scale, y + depth * 0.66, x + 7 * scale, y + 10 * scale);
    ctx.closePath();
    const soil = ctx.createLinearGradient(0, y, 0, y + depth);
    soil.addColorStop(0, "#b98578");
    soil.addColorStop(0.55, "#93697c");
    soil.addColorStop(1, "#785a77");
    ctx.fillStyle = soil;
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.fillStyle = "rgb(255 218 188 / 30%)";
    for (let speck = 0; speck < 7; speck += 1) {
      const sx = x + w * (0.16 + speck * 0.105);
      const sy = y + depth * (0.27 + (speck % 3) * 0.17);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#89b982";
    ctx.strokeStyle = "#668e74";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x + 7 * scale, y + 5 * scale);
    ctx.quadraticCurveTo(x + w * 0.15, y - 16 * scale, x + w * 0.37, y - 9 * scale);
    ctx.quadraticCurveTo(x + w * 0.55, y - 19 * scale, x + w * 0.72, y - 10 * scale);
    ctx.quadraticCurveTo(x + w * 0.88, y - 16 * scale, x + w - 6 * scale, y + 4 * scale);
    ctx.quadraticCurveTo(x + w * 0.54, y + 13 * scale, x + 7 * scale, y + 5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a8cf8c";
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y - 3 * scale, w * 0.37, 5 * scale, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    const flowerColors = ["#f7b0c5", "#ffdf8d", "#d9b8e4", "#fff3da"];
    for (let flower = 0; flower < Math.max(3, Math.floor(w / 42)); flower += 1) {
      const fx = x + 20 * scale + flower * ((w - 40 * scale) / Math.max(1, Math.floor(w / 42) - 1));
      const fy = y - 10 * scale + Math.sin(index * 1.3 + flower) * 3 * scale;
      ctx.fillStyle = flowerColors[(flower + index) % flowerColors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6 * scale, 0, Math.PI * 2);
      ctx.arc(fx - 3 * scale, fy + 2 * scale, 2 * scale, 0, Math.PI * 2);
      ctx.arc(fx + 3 * scale, fy + 2 * scale, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e7b66c";
      ctx.beginPath();
      ctx.arc(fx, fy + 1 * scale, 1.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCollectibles() {
    hearts.forEach((heart, index) => {
      if (heart.collected) return;
      const platform = platforms[heart.platform];
      const x = worldToScreenX(platform.x + platform.width * heart.offset);
      const y = platformTop(platform) - heart.lift * scale + Math.sin(ambientTime * 2.4 + index) * 5 * scale;
      if (x < -40 || x > width + 40) return;
      drawHeart(x, y, 18 * scale, index % 2 ? "#f28a9b" : "#f4a1ad");
      drawStar(x + 17 * scale, y - 12 * scale, 3.5 * scale, ambientTime + index);
    });

    orbs.forEach((orb) => {
      if (!orb.collected) drawOrb(orb);
    });
  }

  function drawVine(x, y, length, phaseOffset = 0) {
    ctx.save();
    ctx.strokeStyle = "rgb(80 137 97 / 78%)";
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + Math.sin(ambientTime + phaseOffset) * 7 * scale,
      y + length * 0.36,
      x + Math.cos(ambientTime + phaseOffset) * 9 * scale,
      y + length * 0.72,
      x + Math.sin(ambientTime + phaseOffset + 1) * 5 * scale,
      y + length,
    );
    ctx.stroke();
    ctx.fillStyle = "#87b88c";
    ctx.beginPath();
    ctx.ellipse(x - 5 * scale, y + length * 0.56, 4 * scale, 2 * scale, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 5 * scale, y + length * 0.79, 4 * scale, 2 * scale, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFairyLights(platform) {
    const x = worldToScreenX(platform.x);
    const y = platformTop(platform) + 10 * scale;
    const widthOfIsland = platform.width;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 16 * scale, y);
    ctx.quadraticCurveTo(x + widthOfIsland * 0.5, y + 28 * scale, x + widthOfIsland - 16 * scale, y);
    ctx.strokeStyle = "rgb(255 227 166 / 80%)";
    ctx.lineWidth = 1.1 * scale;
    ctx.stroke();
    for (let light = 0; light < 7; light += 1) {
      const t = light / 6;
      const lx = x + 16 * scale + t * (widthOfIsland - 32 * scale);
      const ly = y + Math.sin(t * Math.PI) * 24 * scale;
      ctx.fillStyle = light % 2 ? "#ffe39b" : "#fff3c7";
      ctx.shadowColor = "#ffe59d";
      ctx.shadowBlur = 8 * scale;
      ctx.beginPath();
      ctx.arc(lx, ly, 2.1 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCharacter(x, y, kind, frame = 0, faceImagePath = "") {
    const isGirl = kind === "girl";
    const drawScale = scale;
    const bob = Math.sin(frame) * (player.grounded ? 1.4 : 0.5) * drawScale;
    const run = Math.sin(frame * 1.4) * Math.min(1, Math.abs(player.vx) / (180 * drawScale));
    const cx = x + 18 * drawScale;
    const top = y + bob;

    ctx.save();
    ctx.translate(cx, top);
    if (kind === "girl" && phase === "playing") ctx.scale(player.facing || 1, 1);
    ctx.shadowColor = "rgb(89 63 88 / 20%)";
    ctx.shadowBlur = 5 * drawScale;
    ctx.shadowOffsetY = 3 * drawScale;

    ctx.strokeStyle = isGirl ? "#754b64" : "#5c526c";
    ctx.lineWidth = 5 * drawScale;
    ctx.lineCap = "round";
    const legSwing = run * 4 * drawScale;
    ctx.beginPath();
    ctx.moveTo(-5 * drawScale, 43 * drawScale);
    ctx.lineTo(-7 * drawScale + legSwing, 53 * drawScale);
    ctx.moveTo(5 * drawScale, 43 * drawScale);
    ctx.lineTo(7 * drawScale - legSwing, 53 * drawScale);
    ctx.stroke();
    ctx.strokeStyle = "#fff2e9";
    ctx.lineWidth = 4 * drawScale;
    ctx.beginPath();
    ctx.moveTo(-7 * drawScale + legSwing, 53 * drawScale);
    ctx.lineTo(-2 * drawScale + legSwing, 54 * drawScale);
    ctx.moveTo(7 * drawScale - legSwing, 53 * drawScale);
    ctx.lineTo(12 * drawScale - legSwing, 54 * drawScale);
    ctx.stroke();

    if (isGirl) {
      ctx.fillStyle = "#e68aa8";
      ctx.beginPath();
      ctx.moveTo(-11 * drawScale, 23 * drawScale);
      ctx.lineTo(11 * drawScale, 23 * drawScale);
      ctx.lineTo(14 * drawScale, 43 * drawScale);
      ctx.quadraticCurveTo(0, 47 * drawScale, -14 * drawScale, 42 * drawScale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f6c0cd";
      ctx.beginPath();
      ctx.ellipse(0, 31 * drawScale, 11 * drawScale, 9 * drawScale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#83aeca";
      roundedRect(-12 * drawScale, 22 * drawScale, 24 * drawScale, 23 * drawScale, 7 * drawScale);
      ctx.fill();
      ctx.fillStyle = "#edf3eb";
      ctx.fillRect(-1 * drawScale, 25 * drawScale, 2 * drawScale, 18 * drawScale);
      ctx.fillStyle = "#607894";
      ctx.fillRect(-10 * drawScale, 42 * drawScale, 20 * drawScale, 4 * drawScale);
    }

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = isGirl ? "#d887a5" : "#739eb8";
    ctx.lineWidth = 4 * drawScale;
    const armSwing = run * 3 * drawScale;
    ctx.beginPath();
    ctx.moveTo(-10 * drawScale, 27 * drawScale);
    ctx.lineTo(-15 * drawScale, 34 * drawScale + armSwing);
    ctx.moveTo(10 * drawScale, 27 * drawScale);
    ctx.lineTo(15 * drawScale, 34 * drawScale - armSwing);
    ctx.stroke();

    ctx.fillStyle = isGirl ? "#493b52" : "#554652";
    ctx.beginPath();
    ctx.ellipse(0, 12 * drawScale, 17 * drawScale, 18 * drawScale, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(17 * drawScale, 17 * drawScale);
    if (isGirl) {
      ctx.quadraticCurveTo(18 * drawScale, 29 * drawScale, 13 * drawScale, 31 * drawScale);
      ctx.lineTo(12 * drawScale, 16 * drawScale);
      ctx.lineTo(-13 * drawScale, 16 * drawScale);
      ctx.lineTo(-13 * drawScale, 30 * drawScale);
    } else {
      ctx.quadraticCurveTo(13 * drawScale, 22 * drawScale, 10 * drawScale, 23 * drawScale);
      ctx.lineTo(10 * drawScale, 16 * drawScale);
      ctx.lineTo(-12 * drawScale, 16 * drawScale);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd8bb";
    ctx.beginPath();
    ctx.ellipse(0, 14 * drawScale, 13 * drawScale, 13 * drawScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (faceImagePath) {
      const face = loadImage(faceImagePath);
      if (face && face.loaded) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 14 * drawScale, 12 * drawScale, 0, Math.PI * 2);
        ctx.clip();
        drawCover(face.image, -12 * drawScale, 2 * drawScale, 24 * drawScale, 24 * drawScale);
        ctx.restore();
      } else {
        drawFaceDetails(drawScale, isGirl);
      }
    } else {
      drawFaceDetails(drawScale, isGirl);
    }

    if (isGirl) {
      ctx.fillStyle = "#e9a1b4";
      ctx.beginPath();
      ctx.arc(-13 * drawScale, 17 * drawScale, 4 * drawScale, Math.PI * 1.5, Math.PI * 2.5);
      ctx.arc(13 * drawScale, 17 * drawScale, 4 * drawScale, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      ctx.fillStyle = "#f7d186";
      ctx.beginPath();
      ctx.arc(11 * drawScale, -1 * drawScale, 4 * drawScale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#493b52";
      ctx.beginPath();
      ctx.ellipse(-4 * drawScale, 2 * drawScale, 6 * drawScale, 5 * drawScale, -0.4, Math.PI, Math.PI * 2);
      ctx.ellipse(4 * drawScale, 1 * drawScale, 7 * drawScale, 5 * drawScale, 0.3, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFaceDetails(drawScale, isGirl) {
    ctx.fillStyle = "#493b52";
    ctx.beginPath();
    ctx.ellipse(-5 * drawScale, 14 * drawScale, 1.35 * drawScale, 2 * drawScale, 0, 0, Math.PI * 2);
    ctx.ellipse(5 * drawScale, 14 * drawScale, 1.35 * drawScale, 2 * drawScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isGirl ? "#c86c86" : "#bd7280";
    ctx.lineWidth = 1.1 * drawScale;
    ctx.beginPath();
    ctx.arc(0, 18 * drawScale, 3 * drawScale, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.fillStyle = "rgb(235 135 151 / 44%)";
    ctx.beginPath();
    ctx.ellipse(-9 * drawScale, 19 * drawScale, 2.4 * drawScale, 1.3 * drawScale, 0, 0, Math.PI * 2);
    ctx.ellipse(9 * drawScale, 19 * drawScale, 2.4 * drawScale, 1.3 * drawScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFinish() {
    const finalPlatform = platforms[platforms.length - 1];
    const islandX = worldToScreenX(finalPlatform.x);
    const groundY = platformTop(finalPlatform);
    const boyX = worldToScreenX(finalPlatform.x + 260);
    const boyY = groundY - PLAYER_HEIGHT * scale;
    if (islandX > width + 120 || islandX + finalPlatform.width < -100) return;

    drawVine(islandX + 50 * scale, groundY + 23 * scale, 34 * scale, 0.4);
    drawVine(islandX + finalPlatform.width - 45 * scale, groundY + 20 * scale, 42 * scale, 1.6);
    drawFairyLights(finalPlatform);
    drawCharacter(boyX, boyY, "boy", ambientTime * 2, CONFIG.characters.heads.enabled ? CONFIG.characters.heads.boyImage : "");

    const flagX = boyX + 42 * scale;
    const flagY = groundY - 65 * scale;
    ctx.save();
    ctx.strokeStyle = "#8c6881";
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(flagX, groundY);
    ctx.lineTo(flagX, flagY);
    ctx.stroke();
    ctx.fillStyle = "#e886a2";
    ctx.beginPath();
    ctx.moveTo(flagX + 1 * scale, flagY);
    ctx.quadraticCurveTo(flagX + 19 * scale, flagY - 6 * scale, flagX + 34 * scale, flagY + 2 * scale);
    ctx.lineTo(flagX + 33 * scale, flagY + 28 * scale);
    ctx.quadraticCurveTo(flagX + 18 * scale, flagY + 19 * scale, flagX + 1 * scale, flagY + 25 * scale);
    ctx.closePath();
    ctx.fill();
    drawHeart(flagX + 17 * scale, flagY + 12 * scale, 11 * scale, "#fff4df", false);

    const chestX = boyX + 67 * scale;
    const chestY = groundY - 28 * scale;
    ctx.fillStyle = "#a86f58";
    roundedRect(chestX, chestY, 39 * scale, 25 * scale, 5 * scale);
    ctx.fill();
    ctx.fillStyle = "#e6b45e";
    ctx.fillRect(chestX + 3 * scale, chestY + 7 * scale, 33 * scale, 4 * scale);
    ctx.fillRect(chestX + 17 * scale, chestY + 8 * scale, 5 * scale, 14 * scale);
    ctx.fillStyle = "#f8db93";
    ctx.beginPath();
    ctx.arc(chestX + 20 * scale, chestY + 13 * scale, 2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawSparkle(flagX + 43 * scale, flagY - 11 * scale, 5 * scale, 0.8);
    drawSparkle(chestX + 2 * scale, chestY - 9 * scale, 3.5 * scale, 0.8);
  }

  function drawAmbientParticles() {
    ctx.save();
    for (const particle of particles) {
      ctx.globalAlpha = particle.alpha * (0.75 + Math.sin(ambientTime * 2 + particle.sway) * 0.2);
      if (particle.heart) {
        drawHeart(particle.x, particle.y, particle.size * 2.5, "#f5a1b4", false);
      } else {
        drawSparkle(particle.x, particle.y, particle.size, particle.alpha);
      }
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawSky();
    drawBackgroundPhotos();
    platforms.forEach(drawIsland);
    platforms.filter((platform) => platform.width > 250).forEach(drawFairyLights);
    drawCollectibles();
    drawFinish();

    const playerX = worldToScreenX(player.x);
    if (playerX + PLAYER_WIDTH * scale > -30 && playerX < width + 30) {
      drawCharacter(
        playerX,
        player.y,
        "girl",
        player.runTime,
        CONFIG.characters.heads.enabled ? CONFIG.characters.heads.girlImage : "",
      );
    }
    drawAmbientParticles();
  }

  function frame(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const delta = Math.min(0.034, Math.max(0, (timestamp - lastTime) / 1000));
    lastTime = timestamp;
    updateAmbient(delta);
    if (phase === "playing") updateGame(delta);
    draw();
    window.requestAnimationFrame(frame);
  }

  function handleKey(event, pressed) {
    const key = event.key.toLowerCase();
    const left = key === "arrowleft" || key === "a";
    const right = key === "arrowright" || key === "d";
    const jump = key === " " || key === "arrowup" || key === "w";
    if (!left && !right && !jump) return;
    event.preventDefault();
    if (phase === "start" && pressed) {
      beginGame();
      return;
    }
    if (phase === "memory" || phase === "win") return;
    if (left) setInput("left", pressed);
    if (right) setInput("right", pressed);
    if (jump) setInput("jump", pressed);
  }

  window.addEventListener("keydown", (event) => handleKey(event, true));
  window.addEventListener("keyup", (event) => handleKey(event, false));
  window.addEventListener("blur", () => {
    input.left = false;
    input.right = false;
    input.jump = false;
    jumpQueued = false;
  });

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const release = (event) => {
      if (event) event.preventDefault();
      setInput(control, false);
      button.classList.remove("is-pressed");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (phase === "start") beginGame();
      setInput(control, true);
      button.classList.add("is-pressed");
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  startButton.addEventListener("click", beginGame);
  continueButton.addEventListener("click", continueGame);
  replayButton.addEventListener("click", resetGame);
  audioButton.addEventListener("click", () => {
    musicMuted = !musicMuted;
    if (musicMuted) stopAudioPlayback();
    else if (phase === "memory") musicPaused = true;
    else if (phase !== "start") startAudioFromGesture();
    updateAudioButton();
  });
  musicStyleSelect.addEventListener("change", () => {
    changeMusicStyle(musicStyleSelect.value);
  });
  musicVolumeControl.addEventListener("input", () => {
    setAudioVolume(musicVolumeControl.value);
  });
  document.addEventListener("visibilitychange", () => {
    lastTime = 0;
    if (document.hidden) {
      input.left = false;
      input.right = false;
      input.jump = false;
    }
  });
  window.addEventListener("resize", resizeCanvas);

  updateHud();
  musicStyleSelect.value = musicStyleId;
  musicVolumeControl.value = String(Math.round(audioVolume * 100));
  setAudioVolume(musicVolumeControl.value);
  updateAudioButton();
  resizeCanvas();
  initializeParticles();
  window.requestAnimationFrame(frame);
})();
