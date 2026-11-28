/**
 * CodeLingo Curriculum Index & Search Helpers
 */
(function (global) {
  'use strict';

  function getTracks() {
    if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') {
      return [
        require('./html.js'),
        require('./css.js'),
        require('./javascript.js'),
        require('./python.js'),
        require('./sql.js'),
        require('./git.js'),
        require('./bestpractices.js')
      ];
    }
    return global.CodeLingoTracks || [];
  }

  function findTrack(trackId) {
    return getTracks().find((t) => t.id === trackId) || getTracks()[0];
  }

  function findLesson(lessonId) {
    for (const track of getTracks()) {
      const lesson = track.lessons.find((l) => l.id === lessonId);
      if (lesson) return { track, lesson };
    }
    return null;
  }

  function searchDocs(query) {
    const q = String(query || '').trim().toLowerCase();
    const results = [];
    for (const track of getTracks()) {
      for (const lesson of track.lessons) {
        for (let idx = 0; idx < lesson.docs.length; idx++) {
          const doc = lesson.docs[idx];
          const hay = `${track.name} ${lesson.title} ${lesson.level} ${doc.title} ${doc.body} ${doc.code || ''} ${doc.goodPractice || ''}`.toLowerCase();
          if (!q || hay.includes(q)) {
            results.push({
              key: `${lesson.id}:doc:${idx}`,
              trackId: track.id,
              trackName: track.name,
              trackIcon: track.icon,
              trackColor: track.color,
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              level: lesson.level,
              doc
            });
          }
        }
      }
    }
    return results;
  }

  function getStatsSummary() {
    const tracks = getTracks();
    let totalLessons = 0;
    let totalExercises = 0;
    let totalDocs = 0;
    for (const t of tracks) {
      totalLessons += t.lessons.length;
      for (const l of t.lessons) {
        totalExercises += l.exercises.length;
        totalDocs += l.docs.length;
      }
    }
    return { tracks: tracks.length, totalLessons, totalExercises, totalDocs };
  }

  const api = { getTracks, findTrack, findLesson, searchDocs, getStatsSummary };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.CodeLingoCurriculum = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
