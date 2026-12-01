/**
 * CASPER — 자체 제작 음원 플레이어 (music-player.js)
 * 1.10.3: YouTube Music 연동을 걷어 내고, 앱에 함께 담긴 CASPER 음원만 재생한다.
 * 음원은 music/ 폴더에 넣고 아래 CASPER_TRACKS에 한 줄씩 더하면 된다. (music/README.txt)
 */
(function (global) {
  'use strict';

  // { id, title, src } — src는 앱 안의 상대 경로만 허용한다
  const CASPER_TRACKS = [
  ];

  const SRC_RE = /^music\/[A-Za-z0-9._-]+\.(mp3|m4a|ogg|wav)$/i;

  function listTracks() {
    return CASPER_TRACKS.filter(function (t) {
      return t && typeof t.id === 'string' && typeof t.title === 'string' && SRC_RE.test(String(t.src || ''));
    }).map(function (t) { return { id: t.id, title: t.title, src: t.src }; });
  }

  function isSafeTrackSrc(src) {
    return SRC_RE.test(String(src || ''));
  }

  const ChronoMusic = {
    version: '2.0.0',
    listTracks: listTracks,
    isSafeTrackSrc: isSafeTrackSrc
  };

  global.ChronoMusic = ChronoMusic;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChronoMusic;
  }
})(typeof window !== 'undefined' ? window : globalThis);
