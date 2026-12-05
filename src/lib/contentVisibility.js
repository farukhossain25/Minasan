export function contentId(level, lesson, type, index) {
  return [level || 'ALL', lesson ?? 'all', type, index].join(':');
}

export function isContentHidden(hiddenItems, level, lesson, type, index) {
  return Array.isArray(hiddenItems) && hiddenItems.includes(contentId(level, lesson, type, index));
}

export function filterHiddenLesson(lesson, hiddenItems, level) {
  if (!lesson || !Array.isArray(hiddenItems) || hiddenItems.length === 0) return lesson;
  return {
    ...lesson,
    v: (lesson.v || []).filter((_, i) => !isContentHidden(hiddenItems, level, lesson.n, 'vocab', i)),
    g: (lesson.g || []).filter((_, i) => !isContentHidden(hiddenItems, level, lesson.n, 'grammar', i)),
    s: (lesson.s || []).filter((_, i) => !isContentHidden(hiddenItems, level, lesson.n, 'sentence', i)),
    d: (lesson.d || []).filter((_, i) => !isContentHidden(hiddenItems, level, lesson.n, 'dialogue', i)),
    q: (lesson.q || []).filter((_, i) => !isContentHidden(hiddenItems, level, lesson.n, 'quiz', i)),
  };
}

export function visibleLessons(data, hiddenItems) {
  return {
    N5: (data?.N5 || []).map((lesson) => filterHiddenLesson(lesson, hiddenItems, 'N5')),
    N4: (data?.N4 || []).map((lesson) => filterHiddenLesson(lesson, hiddenItems, 'N4')),
  };
}

export function visibleKanji(kanji, hiddenItems) {
  return {
    N5: (kanji?.N5 || []).filter((item) => !isContentHidden(hiddenItems, 'N5', 'kanji', 'kanji', item.k)),
    N4: (kanji?.N4 || []).filter((item) => !isContentHidden(hiddenItems, 'N4', 'kanji', 'kanji', item.k)),
  };
}
