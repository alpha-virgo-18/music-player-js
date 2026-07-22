'use strict';

/**
 * Wavelength Music Player
 * A modular vanilla-JS audio player: state, DOM refs, rendering,
 * playback engine, and event bindings are separated into clear sections.
 */

/* ==========================================================================
   1. Demo playlist data
   Replace the audio/image paths below with your own files in assets/.
   ========================================================================== */
const PLAYLIST = [
  {
    id: 1,
    title: 'Midnight Horizon',
    artist: 'Nova Ray',
    src: 'assets/audio/song1.mp3',
    cover: 'assets/images/song1.jpg',
  },
  {
    id: 2,
    title: 'Electric Bloom',
    artist: 'Kaia Sol',
    src: 'assets/audio/song2.mp3',
    cover: 'assets/images/song2.jpg',
  },
  {
    id: 3,
    title: 'Glass Cities',
    artist: 'Rivon',
    src: 'assets/audio/song3.mp3',
    cover: 'assets/images/song3.jpg',
  },
  {
    id: 4,
    title: 'Velvet Skyline',
    artist: 'Juno Frey',
    src: 'assets/audio/song4.mp3',
    cover: 'assets/images/song4.jpg',
  },
  {
    id: 5,
    title: 'Afterglow',
    artist: 'Dune & Wolfe',
    src: 'assets/audio/song5.mp3',
    cover: 'assets/images/song5.jpg',
  },
  {
    id: 6,
    title: 'Paper Moon',
    artist: 'Lior Vance',
    src: 'assets/audio/song6.mp3',
    cover: 'assets/images/song6.jpg',
  },
];

/* ==========================================================================
   2. Constants & state
   ========================================================================== */
const STORAGE_KEYS = {
  volume: 'wavelength.volume',
  muted: 'wavelength.muted',
  lastTrack: 'wavelength.lastTrackIndex',
  favorites: 'wavelength.favorites',
  theme: 'wavelength.theme',
  repeatMode: 'wavelength.repeatMode',
};

const REPEAT_MODES = ['off', 'all', 'one'];

const state = {
  currentIndex: 0,
  isPlaying: false,
  isShuffled: false,
  repeatMode: 'off', // 'off' | 'all' | 'one'
  favorites: new Set(),
  shuffleHistory: [],
};

/* ==========================================================================
   3. DOM references
   ========================================================================== */
const dom = {
  app: document.getElementById('app'),
  audio: document.getElementById('audio'),

  albumArt: document.getElementById('albumArt'),
  artworkWrap: document.querySelector('.artwork-wrap'),
  songTitle: document.getElementById('songTitle'),
  songArtist: document.getElementById('songArtist'),
  favoriteBtn: document.getElementById('favoriteBtn'),

  progressBar: document.getElementById('progressBar'),
  currentTime: document.getElementById('currentTime'),
  durationTime: document.getElementById('durationTime'),

  playBtn: document.getElementById('playBtn'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  shuffleBtn: document.getElementById('shuffleBtn'),
  repeatBtn: document.getElementById('repeatBtn'),

  muteBtn: document.getElementById('muteBtn'),
  volumeBar: document.getElementById('volumeBar'),

  playlistEl: document.getElementById('playlist'),
  playlistCount: document.getElementById('playlistCount'),

  themeToggle: document.getElementById('themeToggle'),
  toastContainer: document.getElementById('toastContainer'),
};

/* ==========================================================================
   4. Utilities
   ========================================================================== */

/** Formats seconds as m:ss, guarding against NaN/Infinity from metadata not yet loaded. */
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${mins}:${secs}`;
}

/** Updates a range input's filled-track CSS variable to match its current value. */
function paintRangeFill(rangeEl) {
  const pct = ((rangeEl.value - rangeEl.min) / (rangeEl.max - rangeEl.min)) * 100;
  rangeEl.style.setProperty('--pct', `${pct}%`);
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2400);
}

/* ==========================================================================
   5. Persistence (localStorage)
   ========================================================================== */
function loadPersistedState() {
  const savedVolume = localStorage.getItem(STORAGE_KEYS.volume);
  const savedMuted = localStorage.getItem(STORAGE_KEYS.muted);
  const savedTrack = localStorage.getItem(STORAGE_KEYS.lastTrack);
  const savedFavorites = localStorage.getItem(STORAGE_KEYS.favorites);
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  const savedRepeat = localStorage.getItem(STORAGE_KEYS.repeatMode);

  dom.audio.volume = savedVolume !== null ? Number(savedVolume) : 0.8;
  dom.volumeBar.value = Math.round(dom.audio.volume * 100);
  dom.audio.muted = savedMuted === 'true';

  if (savedFavorites) {
    try {
      state.favorites = new Set(JSON.parse(savedFavorites));
    } catch {
      state.favorites = new Set();
    }
  }

  if (savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    dom.themeToggle.setAttribute('aria-pressed', 'true');
    dom.themeToggle.setAttribute('aria-label', 'Switch to dark theme');
  }

  if (savedRepeat && REPEAT_MODES.includes(savedRepeat)) {
    state.repeatMode = savedRepeat;
  }

  const trackIndex = savedTrack !== null ? Number(savedTrack) : 0;
  state.currentIndex = Number.isInteger(trackIndex) && trackIndex >= 0 && trackIndex < PLAYLIST.length ? trackIndex : 0;
}

function persistVolume() {
  localStorage.setItem(STORAGE_KEYS.volume, String(dom.audio.volume));
  localStorage.setItem(STORAGE_KEYS.muted, String(dom.audio.muted));
}

function persistCurrentTrack() {
  localStorage.setItem(STORAGE_KEYS.lastTrack, String(state.currentIndex));
}

function persistFavorites() {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
}

function persistRepeatMode() {
  localStorage.setItem(STORAGE_KEYS.repeatMode, state.repeatMode);
}

/* ==========================================================================
   6. Rendering
   ========================================================================== */
function renderPlaylist() {
  dom.playlistEl.innerHTML = '';

  PLAYLIST.forEach((track, index) => {
    const item = document.createElement('li');
    item.className = 'track-item';
    item.dataset.index = String(index);
    item.setAttribute('role', 'option');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-selected', String(index === state.currentIndex));

    const isFav = state.favorites.has(track.id);

    item.innerHTML = `
      <div class="track-item__thumb">
        <img src="${track.cover}" alt="" />
        <div class="track-item__playing-indicator" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
      </div>
      <div class="track-item__meta">
        <p class="track-item__title">${track.title}</p>
        <p class="track-item__artist">${track.artist}</p>
      </div>
      <span class="track-item__duration" data-role="duration">--:--</span>
      <button
        class="track-item__fav ${isFav ? 'is-favorite' : ''}"
        type="button"
        aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
        aria-pressed="${isFav}"
        data-role="fav-btn"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="${isFav ? 'currentColor' : 'none'}" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 20.5s-7.5-4.6-10-9.2C.5 8 2 4.5 5.6 3.8c2-.4 4 .5 6.4 3 2.4-2.5 4.4-3.4 6.4-3 3.6.7 5.1 4.2 3.6 7.5-2.5 4.6-10 9.2-10 9.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        </svg>
      </button>
    `;

    dom.playlistEl.appendChild(item);
    preloadDuration(track, item.querySelector('[data-role="duration"]'));
  });

  updateCurrentTrackHighlight();
  dom.playlistCount.textContent = `${PLAYLIST.length} song${PLAYLIST.length === 1 ? '' : 's'}`;
}

/** Loads metadata for a playlist entry just to display its duration, without affecting the main player. */
function preloadDuration(track, labelEl) {
  const probe = new Audio();
  probe.preload = 'metadata';
  probe.src = track.src;
  probe.addEventListener(
    'loadedmetadata',
    () => {
      labelEl.textContent = formatTime(probe.duration);
    },
    { once: true }
  );
  probe.addEventListener('error', () => {
    labelEl.textContent = '--:--';
  }, { once: true });
}

function updateCurrentTrackHighlight() {
  const items = dom.playlistEl.querySelectorAll('.track-item');
  items.forEach((item) => {
    const isCurrent = Number(item.dataset.index) === state.currentIndex;
    item.classList.toggle('is-current', isCurrent);
    item.setAttribute('aria-selected', String(isCurrent));
  });
}

function renderCurrentTrack() {
  const track = PLAYLIST[state.currentIndex];

  dom.albumArt.src = track.cover;
  dom.albumArt.alt = `Album artwork for ${track.title}`;
  dom.songTitle.textContent = track.title;
  dom.songArtist.textContent = track.artist;
  document.title = `${track.title} · ${track.artist} — Wavelength`;

  const isFav = state.favorites.has(track.id);
  dom.favoriteBtn.setAttribute('aria-pressed', String(isFav));
  dom.favoriteBtn.setAttribute('aria-label', isFav ? 'Remove song from favorites' : 'Add song to favorites');

  updateCurrentTrackHighlight();
}

function updatePlayButtonUI() {
  dom.playBtn.classList.toggle('is-playing', state.isPlaying);
  dom.playBtn.setAttribute('aria-label', state.isPlaying ? 'Pause' : 'Play');
  dom.artworkWrap.classList.toggle('is-playing', state.isPlaying);
  dom.app.classList.toggle('is-playing', state.isPlaying);
}

function updateRepeatButtonUI() {
  dom.repeatBtn.dataset.mode = state.repeatMode;
  dom.repeatBtn.classList.toggle('is-active', state.repeatMode !== 'off');
  const labels = { off: 'Repeat off', all: 'Repeat all', one: 'Repeat one' };
  dom.repeatBtn.setAttribute('aria-label', `${labels[state.repeatMode]}. Click to change.`);
}

/* ==========================================================================
   7. Playback engine
   ========================================================================== */
function loadTrack(index, { autoplay = false } = {}) {
  state.currentIndex = index;
  const track = PLAYLIST[index];

  dom.audio.src = track.src;
  renderCurrentTrack();
  persistCurrentTrack();

  if (autoplay) {
    playTrack();
  } else {
    resetProgressUI();
  }
}

function playTrack() {
  dom.audio
    .play()
    .then(() => {
      state.isPlaying = true;
      updatePlayButtonUI();
    })
    .catch(() => {
      showToast('Unable to play — check that the audio file exists.');
    });
}

function pauseTrack() {
  dom.audio.pause();
  state.isPlaying = false;
  updatePlayButtonUI();
}

function togglePlay() {
  if (state.isPlaying) {
    pauseTrack();
  } else {
    playTrack();
  }
}

function resetProgressUI() {
  dom.progressBar.value = 0;
  paintRangeFill(dom.progressBar);
  dom.currentTime.textContent = '0:00';
}

/** Picks the next track index, honoring shuffle mode. */
function getNextIndex() {
  if (state.isShuffled) {
    if (PLAYLIST.length === 1) return 0;
    let next;
    do {
      next = Math.floor(Math.random() * PLAYLIST.length);
    } while (next === state.currentIndex);
    return next;
  }
  return (state.currentIndex + 1) % PLAYLIST.length;
}

function getPrevIndex() {
  if (state.isShuffled) {
    return getNextIndex();
  }
  return (state.currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
}

function playNext({ autoplay = true } = {}) {
  loadTrack(getNextIndex(), { autoplay });
}

function playPrev({ autoplay = true } = {}) {
  loadTrack(getPrevIndex(), { autoplay });
}

/** Handles the 'ended' event, respecting the current repeat mode for autoplay behavior. */
function handleTrackEnded() {
  if (state.repeatMode === 'one') {
    dom.audio.currentTime = 0;
    playTrack();
    return;
  }

  const isLastTrack = !state.isShuffled && state.currentIndex === PLAYLIST.length - 1;

  if (isLastTrack && state.repeatMode === 'off') {
    state.isPlaying = false;
    updatePlayButtonUI();
    resetProgressUI();
    return;
  }

  playNext({ autoplay: true });
}

/* ==========================================================================
   8. Feature actions
   ========================================================================== */
function toggleShuffle() {
  state.isShuffled = !state.isShuffled;
  dom.shuffleBtn.setAttribute('aria-pressed', String(state.isShuffled));
  dom.shuffleBtn.classList.toggle('is-active', state.isShuffled);
  showToast(state.isShuffled ? 'Shuffle on' : 'Shuffle off');
}

function cycleRepeatMode() {
  const currentPos = REPEAT_MODES.indexOf(state.repeatMode);
  state.repeatMode = REPEAT_MODES[(currentPos + 1) % REPEAT_MODES.length];
  updateRepeatButtonUI();
  persistRepeatMode();

  const labels = { off: 'Repeat off', all: 'Repeat all', one: 'Repeat one' };
  showToast(labels[state.repeatMode]);
}

function toggleFavorite(trackId) {
  const track = PLAYLIST.find((t) => t.id === trackId);
  if (!track) return;

  if (state.favorites.has(trackId)) {
    state.favorites.delete(trackId);
    showToast(`Removed "${track.title}" from favorites`);
  } else {
    state.favorites.add(trackId);
    showToast(`Added "${track.title}" to favorites`);
  }

  persistFavorites();
  renderCurrentTrack();
  renderPlaylist();
}

function toggleMute() {
  dom.audio.muted = !dom.audio.muted;
  dom.muteBtn.classList.toggle('is-muted', dom.audio.muted);
  dom.muteBtn.setAttribute('aria-pressed', String(dom.audio.muted));
  persistVolume();
}

function setVolume(value) {
  const normalized = Math.min(100, Math.max(0, Number(value)));
  dom.audio.volume = normalized / 100;
  dom.audio.muted = normalized === 0;
  dom.muteBtn.classList.toggle('is-muted', dom.audio.muted);
  dom.muteBtn.setAttribute('aria-pressed', String(dom.audio.muted));
  dom.volumeBar.setAttribute('aria-valuetext', `${Math.round(normalized)} percent`);
  paintRangeFill(dom.volumeBar);
  persistVolume();
}

function seekTo(percent) {
  if (!Number.isFinite(dom.audio.duration)) return;
  dom.audio.currentTime = (percent / 100) * dom.audio.duration;
}

function seekBy(deltaSeconds) {
  if (!Number.isFinite(dom.audio.duration)) return;
  const newTime = Math.min(Math.max(dom.audio.currentTime + deltaSeconds, 0), dom.audio.duration);
  dom.audio.currentTime = newTime;
}

function toggleTheme() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const next = isLight ? 'dark' : 'light';

  if (next === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  dom.themeToggle.setAttribute('aria-pressed', String(next === 'light'));
  dom.themeToggle.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  localStorage.setItem(STORAGE_KEYS.theme, next);
}

/* ==========================================================================
   9. Event bindings
   ========================================================================== */
function bindAudioEvents() {
  dom.audio.addEventListener('loadedmetadata', () => {
    dom.durationTime.textContent = formatTime(dom.audio.duration);
    dom.progressBar.setAttribute('aria-valuetext', `0 minutes 0 seconds of ${formatTime(dom.audio.duration)}`);
  });

  dom.audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(dom.audio.duration) || dom.audio.duration === 0) return;
    const percent = (dom.audio.currentTime / dom.audio.duration) * 100;
    dom.progressBar.value = percent;
    paintRangeFill(dom.progressBar);
    dom.currentTime.textContent = formatTime(dom.audio.currentTime);
    dom.progressBar.setAttribute(
      'aria-valuetext',
      `${formatTime(dom.audio.currentTime)} of ${formatTime(dom.audio.duration)}`
    );
  });

  dom.audio.addEventListener('ended', handleTrackEnded);

  dom.audio.addEventListener('error', () => {
    showToast('Audio file could not be loaded. Add your file to assets/audio/.');
  });
}

function bindControlEvents() {
  dom.playBtn.addEventListener('click', togglePlay);
  dom.nextBtn.addEventListener('click', () => playNext());
  dom.prevBtn.addEventListener('click', () => playPrev());
  dom.shuffleBtn.addEventListener('click', toggleShuffle);
  dom.repeatBtn.addEventListener('click', cycleRepeatMode);
  dom.muteBtn.addEventListener('click', toggleMute);
  dom.themeToggle.addEventListener('click', toggleTheme);

  dom.favoriteBtn.addEventListener('click', () => {
    toggleFavorite(PLAYLIST[state.currentIndex].id);
    dom.favoriteBtn.classList.remove('pulse');
    void dom.favoriteBtn.offsetWidth; // restart animation
    dom.favoriteBtn.classList.add('pulse');
  });

  dom.progressBar.addEventListener('input', (e) => {
    seekTo(Number(e.target.value));
    paintRangeFill(dom.progressBar);
  });

  dom.volumeBar.addEventListener('input', (e) => {
    setVolume(e.target.value);
  });
}

function bindPlaylistEvents() {
  dom.playlistEl.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-role="fav-btn"]');
    const item = e.target.closest('.track-item');
    if (!item) return;

    const index = Number(item.dataset.index);

    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(PLAYLIST[index].id);
      return;
    }

    loadTrack(index, { autoplay: true });
  });

  dom.playlistEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target.closest('.track-item');
    if (!item) return;
    e.preventDefault();
    loadTrack(Number(item.dataset.index), { autoplay: true });
  });
}

/** Global keyboard shortcuts: Space (play/pause), Left/Right (seek), Up/Down (volume). */
function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    const isTypingTarget = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if (isTypingTarget) return;

    switch (e.key) {
      case ' ':
        e.preventDefault();
        togglePlay();
        break;
      case 'ArrowRight':
        e.preventDefault();
        seekBy(5);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        seekBy(-5);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setVolume(Math.min(100, Number(dom.volumeBar.value) + 5));
        dom.volumeBar.value = Math.round(dom.audio.volume * 100);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setVolume(Math.max(0, Number(dom.volumeBar.value) - 5));
        dom.volumeBar.value = Math.round(dom.audio.volume * 100);
        break;
      default:
        break;
    }
  });
}

/* ==========================================================================
   10. Init
   ========================================================================== */
function init() {
  loadPersistedState();
  renderPlaylist();
  renderCurrentTrack();
  updateRepeatButtonUI();

  dom.audio.src = PLAYLIST[state.currentIndex].src;
  paintRangeFill(dom.volumeBar);
  dom.muteBtn.classList.toggle('is-muted', dom.audio.muted);
  dom.muteBtn.setAttribute('aria-pressed', String(dom.audio.muted));

  bindAudioEvents();
  bindControlEvents();
  bindPlaylistEvents();
  bindKeyboardShortcuts();
}

document.addEventListener('DOMContentLoaded', init);
