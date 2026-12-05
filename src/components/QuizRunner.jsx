import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, Eye, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { NeuButton, NeuCard, ProgressBar } from './ui';
import { cn } from '../lib/utils';

export default function QuizRunner({
  questions,
  title,
  subtitle,
  onRestart,
  passMark = 60,
  durationSeconds = 0,
  timeLimitSeconds = 0,
  revealAnswers = true,
  onTimeUp,
}) {
  const timeLimit = Math.max(0, Math.floor(Number(durationSeconds) || Number(timeLimitSeconds) || 0));
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [remaining, setRemaining] = useState(timeLimit);
  const [showReview, setShowReview] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');

  useEffect(() => {
    setCurrent(0);
    setAnswers([]);
    setFinished(false);
    setTimedOut(false);
    setRemaining(timeLimit);
    setShowReview(false);
    setReviewFilter('all');
  }, [questions, timeLimit]);

  useEffect(() => {
    if (!timeLimit || finished) return undefined;
    const deadline = Date.now() + timeLimit * 1000;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds <= 0) {
        setTimedOut(true);
        setFinished(true);
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [questions, timeLimit, finished]);

  useEffect(() => {
    if (timedOut) onTimeUp?.();
  }, [timedOut, onTimeUp]);

  const score = useMemo(
    () => questions.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0),
    [answers, questions],
  );
  const answeredCount = answers.filter((answer) => answer !== undefined).length;
  const percent = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const question = questions[current];
  const picked = answers[current];
  const answered = picked !== undefined;

  if (!questions.length) {
    return <NeuCard className="text-center subtext">এই মুহূর্তে প্রশ্ন তৈরি করা যায়নি। আবার চেষ্টা করো。</NeuCard>;
  }

  const choose = (optionIndex) => {
    if (answered) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = optionIndex;
      return next;
    });
  };

  const goNext = () => {
    if (!answered || timedOut) return;
    if (current >= questions.length - 1) {
      setFinished(true);
      return;
    }
    setCurrent((value) => value + 1);
  };

  const restart = () => {
    setCurrent(0);
    setAnswers([]);
    setFinished(false);
    setTimedOut(false);
    setRemaining(timeLimit);
    setShowReview(false);
    setReviewFilter('all');
    onRestart?.();
  };

  if (finished) {
    const passed = !timedOut && percent >= passMark;
    return (
      <div className="space-y-5">
        <NeuCard className="text-center">
          <div className={cn('mx-auto flex h-20 w-20 items-center justify-center rounded-full', passed ? 'bg-success/15 text-success' : 'bg-accent/15 text-accent')}>
            {passed ? <Trophy size={38} /> : <RotateCcw size={38} />}
          </div>
          <h3 className="mt-4 text-2xl font-extrabold">{timedOut ? 'সময় শেষ! ・ じかんぎれ' : passed ? 'দারুণ করেছো! ・ おめでとう' : 'আরেকবার চেষ্টা করো ・ もういちど'}</h3>
          <p className="subtext mt-1 text-sm">{title} ・ {timedOut ? 'সময় শেষ, উত্তর জমা হয়েছে' : 'ফলাফল'}</p>
          <div className="my-5 text-5xl font-extrabold text-accent">{score}<span className="text-2xl subtext"> / {questions.length}</span></div>
          <ProgressBar value={percent} className="mx-auto max-w-md" />
          <p className="mt-3 text-sm font-bold">{percent}% সঠিক ・ せいかいりつ {percent}%</p>
          <p className="subtext mt-1 text-xs">পাস মার্ক {passMark}% ・ {timedOut ? 'নির্ধারিত সময়ে শেষ করা যায়নি' : passed ? 'পাস করেছো' : 'আরেকটু অনুশীলন দরকার'}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <NeuButton className="!bg-accent-fill !text-white" onClick={restart}><RotateCcw size={16} /> নতুন প্রশ্নে আবার</NeuButton>
            <NeuButton onClick={() => setShowReview((value) => !value)}><Eye size={16} /> {showReview ? 'উত্তর লুকাও' : 'উত্তর দেখো'}</NeuButton>
          </div>
        </NeuCard>

        {showReview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-[var(--line)] bg-[var(--surface)] p-3">
              <div className="text-sm font-extrabold">উত্তর পর্যালোচনা ・ かいとう</div>
              <div className="flex rounded-xl bg-[var(--surface-subtle)] p-1" role="group" aria-label="পর্যালোচনার ফিল্টার">
                <button type="button" onClick={() => setReviewFilter('all')} aria-pressed={reviewFilter === 'all'} className={cn('min-h-[44px] min-w-[44px] rounded-lg px-3 text-xs font-bold', reviewFilter === 'all' ? 'bg-[var(--surface)] text-accent shadow-sm' : 'subtext')}>সব</button>
                <button type="button" onClick={() => setReviewFilter('wrong')} aria-pressed={reviewFilter === 'wrong'} className={cn('min-h-[44px] min-w-[44px] rounded-lg px-3 text-xs font-bold', reviewFilter === 'wrong' ? 'bg-[var(--surface)] text-accent shadow-sm' : 'subtext')}>শুধু ভুল</button>
              </div>
            </div>
            {questions.map((q, i) => {
              const chosen = answers[i];
              const right = chosen === q.answer;
              if (reviewFilter === 'wrong' && right) return null;
              return (
                <NeuCard key={q.id} className="!p-4">
                  <div className="flex items-start gap-3">
                    {right ? <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={20} /> : <XCircle className="mt-0.5 shrink-0 text-accent" size={20} />}
                    <div className="min-w-0 flex-1">
                      <div className="subtext text-[11px]">{q.category} ・ {q.source} ・ প্রশ্ন {i + 1}</div>
                      <h4 className="mt-1 font-bold wrap-anywhere">{q.prompt}</h4>
                      <p className="mt-2 text-sm">তোমার উত্তর: <b className={right ? 'text-success' : 'text-accent'}>{chosen === undefined ? 'দেওয়া হয়নি' : q.options[chosen]}</b></p>
                      {!right && <p className="text-sm">সঠিক উত্তর: <b className="text-success">{q.options[q.answer]}</b></p>}
                      <p className="subtext mt-1 text-xs leading-6">{q.explanation}</p>
                    </div>
                  </div>
                </NeuCard>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <NeuCard>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold">{title}</h3>
          {subtitle && <p className="subtext mt-0.5 text-xs">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {timeLimit > 0 && (
            <span
              role="timer"
              aria-label={`অবশিষ্ট সময় ${Math.floor(remaining / 60)} মিনিট ${remaining % 60} সেকেন্ড`}
              className={cn('chip font-mono tabular-nums', remaining <= 60 ? 'badge-accent !text-[var(--danger)]' : 'text-accent')}
            >
              <Clock3 size={14} aria-hidden="true" /> {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}
            </span>
          )}
          <span className="chip text-accent">{question.category} ・ {current + 1}/{questions.length}</span>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar value={(answeredCount / questions.length) * 100} />
        <div className="subtext mt-2 flex justify-between text-[11px]"><span>উত্তর: {answeredCount}/{questions.length}</span><span>স্কোর: {score}</span></div>
      </div>

      <div className="mt-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface-subtle)] p-5 md:p-7">
        <div className="subtext text-[11px]">{question.source}</div>
        <h4 className="mt-2 text-xl font-extrabold leading-8 wrap-anywhere">{question.prompt}</h4>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const correct = optionIndex === question.answer;
          const isPicked = optionIndex === picked;
          return (
            <button
              key={`${question.id}-${optionIndex}`}
              disabled={answered}
              onClick={() => choose(optionIndex)}
              aria-pressed={isPicked}
              className={cn(
                'min-h-[52px] rounded-[14px] border px-4 py-3.5 text-left text-sm font-semibold transition wrap-anywhere',
                !answered && 'border-[var(--line)] bg-[var(--surface)] hover:border-accent hover:bg-accent/5',
                revealAnswers && answered && correct && 'border-success bg-success/10 text-success ring-1 ring-success',
                revealAnswers && answered && isPicked && !correct && 'border-accent bg-accent/10 text-accent ring-1 ring-accent',
                revealAnswers && answered && !correct && !isPicked && 'border-[var(--line)] bg-[var(--surface-subtle)] subtext',
                !revealAnswers && isPicked && 'border-accent bg-accent/10 text-accent ring-1 ring-accent',
                !revealAnswers && answered && !isPicked && 'border-[var(--line)] bg-[var(--surface-subtle)]',
              )}
            >
              <span className="mr-2 font-extrabold">{String.fromCharCode(65 + optionIndex)}.</span>{option}
              {revealAnswers && answered && correct && <CheckCircle2 size={16} className="ml-2 inline" aria-label="সঠিক উত্তর" />}
              {revealAnswers && answered && isPicked && !correct && <XCircle size={16} className="ml-2 inline" aria-label="তোমার ভুল উত্তর" />}
            </button>
          );
        })}
      </div>

      {answered && revealAnswers && (
        <div className={cn('mt-4 rounded-[16px] border p-4 text-sm leading-7', picked === question.answer ? 'border-success/25 bg-success/10' : 'border-accent/20 bg-accent/10')} role="status" aria-live="polite">
          <b>{picked === question.answer ? '✅ সঠিক! ・ せいかい' : '❌ সঠিক উত্তর: ' + question.options[question.answer]}</b>
          <p className="mt-1">{question.explanation}</p>
        </div>
      )}
      {answered && !revealAnswers && (
        <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface-subtle)] p-4 text-sm leading-7" role="status" aria-live="polite">
          <b>উত্তর সংরক্ষিত হয়েছে।</b>
          <p className="subtext mt-1">মক টেস্টের পরীক্ষক মোডে সঠিক উত্তর ও ব্যাখ্যা ফলাফল পাতায় দেখানো হবে।</p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="subtext text-xs">প্রশ্নে চাপ দাও, তারপর পরের ধাপে যাও</span>
        <NeuButton className="!bg-accent-fill !text-white" onClick={goNext} disabled={!answered}>
          {current === questions.length - 1 ? 'ফলাফল দেখো' : 'পরের প্রশ্ন'} <ArrowRight size={16} />
        </NeuButton>
      </div>
    </NeuCard>
  );
}
