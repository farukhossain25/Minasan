import { kanaOf, lessonKana } from './japanese';
import { meaningForSpeech } from './speechText';

// Builds the listenable Minna no Nihongo conversation-practice queue.
// Each lesson has four A/B dialogue lines: Japanese, Romaji and Bangla.
export function conversationItems({ data, level, lessonNo = 1, all = false, withBangla = true }) {
  const lessons = all
    ? (data[level] || [])
    : [(data[level] || []).find((lesson) => Number(lesson.n) === Number(lessonNo))].filter(Boolean);
  const items = [];

  lessons.forEach((lesson) => {
    items.push({
      t: `${lessonKana(lesson.n)} ${kanaOf(lesson.jp, lesson.jr)}`,
      lang: 'ja',
      el: null,
      lesson: lesson.n,
      line: -1,
    });
    lesson.d.forEach((line, index) => {
      items.push({
        t: line[0],
        lang: 'ja',
        el: `d${index}`,
        lesson: lesson.n,
        line: index,
      });
      if (withBangla) {
        items.push({
          t: meaningForSpeech(line[2]),
          lang: 'bn',
          el: `d${index}`,
          lesson: lesson.n,
          line: index,
        });
      }
    });
  });

  return items;
}
