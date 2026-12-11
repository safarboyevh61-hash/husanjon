export const HOMEWORK_DELAY_MS = 5 * 60 * 60 * 1000;
export const HOMEWORK_STORAGE_PREFIX = 'testuz.lesson451.';
export function readLessonState(id, storage) {
  try {
    const record = JSON.parse(storage?.getItem(HOMEWORK_STORAGE_PREFIX + encodeURIComponent(id)) || 'null');
    if (Number.isFinite(record?.completedAt) && record.completedAt >= 0) return record;
  } catch {}
  return {};
}
export function assessmentResult(quiz, selected) {
  if (!Array.isArray(quiz) || quiz.length !== 10 || !Array.isArray(selected) || selected.length !== 10 ||
      !Array.from(selected).every(a => Number.isInteger(a) && a >= 0 && a < 4)) return null;
  return quiz.reduce((total, item, i) => total + (selected[i] === item.correct ? 1 : 0), 0);
}
export function validLesson(item) {
  return typeof item?.id === 'string' && item.id.trim() && typeof item.title === 'string' &&
    typeof item.homework?.prompt === 'string' && item.homework.prompt.trim() &&
    Array.isArray(item.quiz) && item.quiz.length === 10 &&
    item.quiz.every(q => typeof q.question === 'string' && q.question.trim() && Array.isArray(q.options) &&
      q.options.length === 4 && q.options.every(o => typeof o === 'string' && o.trim()) &&
      new Set(q.options.map(o => o.trim().toLocaleLowerCase('uz'))).size === 4 &&
      Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3);
}
export function createLessonGate({container, onReady, onNext, canNext, onChange, storage, now = Date.now}) {
  if (!container) throw new TypeError('A lesson gate container is required.');
  if (storage === undefined) { try { storage = window.localStorage; } catch { storage = null; } }
  const memory = new Map(), notified = new Set();
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  let lesson, timer, refreshHomework;
  function node(tag,text,cls) {
    const n = doc.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  const state = id => memory.get(id) ?? readLessonState(id, storage);
  function getState(id) {
    const data = state(id);
    const completedAt = Number.isFinite(data.completedAt) ? data.completedAt : null;
    return {
      completedAt,
      quizDone: Number.isFinite(data.quizCompletedAt) || (Array.isArray(data.quizAnswers) && data.quizAnswers.length === 10 &&
        data.quizAnswers.every(a => Number.isInteger(a) && a >= 0 && a < 4)),
      homeworkDone: typeof data.homeworkText === 'string' && !!data.homeworkText.trim(),
      homeworkReady: completedAt !== null && now() >= completedAt + HOMEWORK_DELAY_MS
    };
  }
  function announce(id) { if (typeof onChange === 'function') onChange(id,getState(id)); }
  function save(id, data) {
    memory.set(id, data);
    try { storage?.setItem(HOMEWORK_STORAGE_PREFIX + encodeURIComponent(id), JSON.stringify(data)); } catch {}
  }
  function clearTimer() { if(timer != null) { win.clearTimeout(timer); timer = undefined; } }
  function render() {
    clearTimer();
    refreshHomework = null;
    container.replaceChildren();
    container.hidden = !lesson;
    if (!lesson) return;
    const current = lesson;
    const data = state(current.id);
    const panel = node('section',null,'gate451-panel');
    panel.append(node('p','DARSDAN KEYIN','gate451-kicker'),node('h2','Test va uy vazifasi'));
    container.append(panel);
    if (!Number.isFinite(data.completedAt)) {
      panel.append(node('p','Darsni oxirigacha ko‘ring. Shundan keyin 10 ta test va uyga vazifa ochiladi.'));
      return;
    }
    const answers = Array.isArray(data.quizAnswers) ? data.quizAnswers : null;
    const earned = assessmentResult(current.quiz, answers);
    const quiz = node('details',null,'gate451-box');
    quiz.id = 'dars451-test';
    const summary = node('summary',earned === null ? 'Mavzu bo‘yicha test · 10 ta savol' : 'Test natijasi · ' + earned + '/10');
    quiz.append(summary);
    panel.append(quiz);
    if (earned !== null) {
      const feedback = node('ol',null,'gate451-feedback');
      current.quiz.forEach((q,i) => {
        const li = node('li',null,answers[i] === q.correct ? 'gate451-right' : 'gate451-wrong');
        li.append(node('strong',q.question),node('p','Sizning javobingiz: '+q.options[answers[i]]),
          node('p','To‘g‘ri javob: '+q.options[q.correct]+(q.explanation ? '. '+q.explanation : '')));
        feedback.append(li);
      });
      const card = node('div',null,'gate451-result');
      card.append(node('h3','Test yakunlandi'));
      const duration = Number.isFinite(data.quizDuration) ? Math.floor(data.quizDuration / 1000) : null;
      const stats = node('div',null,'gate451-stats');
      const clock = duration === null ? '—' : Math.floor(duration/60) + ':' + String(duration%60).padStart(2,'0');
      [['Vaqt',clock],['Ball',earned+'/10'],['Aniqlik',(earned*10)+'%']].forEach(([label,value])=>{
        const tile = node('div'); tile.append(node('small',label),node('strong',value)); stats.append(tile);
      });
      const review = node('details',null,'gate451-review'); review.append(node('summary','Javoblaringizni ko‘rish'),feedback);
      const actions = node('div',null,'gate451-actions');
      const retry = node('button','Qayta urinish','gate451-action gate451-secondary');
      retry.type = 'button';
      retry.onclick = () => {
        const {quizAnswers,quizDuration,...remaining} = state(current.id);
        save(current.id,remaining); render(); openQuiz(); announce(current.id);
      };
      actions.append(retry);
      if (typeof onNext === 'function' && (typeof canNext !== 'function' || canNext(current))) {
        const next = node('button','Keyingi dars','gate451-action'); next.type = 'button'; next.onclick = () => onNext(current); actions.append(next);
      }
      card.append(stats,review,actions);
      quiz.append(card);
    } else {
      const form = node('form',null,'gate451-form');
      const nonce = 'g451-' + Math.random().toString(36).slice(2);
      let startedAt;
      quiz.addEventListener('toggle',()=>{ if (quiz.open && startedAt === undefined) startedAt = now(); });
      form.addEventListener('change',()=>{ if (startedAt === undefined) startedAt = now(); },{once:true});
      current.quiz.forEach((q,i) => {
        const group = node('fieldset',null,'gate451-question');
        group.append(node('legend',(i+1)+'. '+q.question));
        q.options.forEach((opt,j) => {
          const label = node('label',null,'gate451-option'), radio = node('input');
          radio.type = 'radio'; radio.name = nonce+i; radio.value = String(j); radio.required = true;
          label.append(radio,node('span','ABCD'[j]+'. '+opt));group.append(label);
        });
        form.append(group);
      });
      const submit = node('button','Natijani ko‘rish','gate451-action');
      submit.type = 'submit'; form.append(submit);
      form.onsubmit = e => {
        e.preventDefault();
        if (lesson !== current) return;
        const fields = new win.FormData(form);
        const picks = current.quiz.map((_,i) => fields.has(nonce+i) ? Number(fields.get(nonce+i)) : null);
        if (assessmentResult(current.quiz,picks) === null) return;
        const old=state(current.id);
        save(current.id,{...old,quizAnswers:picks,quizCompletedAt:old.quizCompletedAt ?? now(),quizDuration:Math.max(0,now()-(startedAt ?? now()))});
        render();openQuiz();announce(current.id);
      };
      quiz.append(form);
    }
    const homework = node('details',null,'gate451-box gate451-homework');
    homework.id = 'dars451-uy-vazifa';
    const hSummary = node('summary','Uyga vazifa');
    const timing = node('p',null,'gate451-timing'); timing.setAttribute('role','status');
    const task = node('p',current.homework.prompt,'gate451-task');
    const reply = node('div',null,'gate451-homework-input');
    homework.append(hSummary,task);
    if (Array.isArray(current.homework.criteria) && current.homework.criteria.length) {
      const list = node('ul',null,'gate451-criteria');
      current.homework.criteria.filter(x=>typeof x==='string').forEach(x=>list.append(node('li',x)));
      homework.append(list);
    }
    homework.append(timing,reply);
    panel.append(homework);
    function updateHomework() {
      clearTimer();
      if (lesson !== current) return;
      const remaining = data.completedAt + HOMEWORK_DELAY_MS - now();
      const currentRecord = state(current.id);
      if (remaining > 0) {
        const allMinutes = Math.ceil(remaining / 60000);
        const hh = Math.floor(allMinutes / 60), mm = allMinutes % 60;
        const label = (hh ? hh+' soat' : '') + (hh && mm ? ' ' : '') + (mm ? mm+' daqiqa' : '');
        hSummary.textContent = 'Uyga vazifa · tayyorlanish vaqti';
        timing.textContent = 'Topshirish ochilishiga: '+label+' qoldi. Eslatma TestUz’ni ochganingizda ko‘rinadi.';
        reply.replaceChildren();
        timer = win.setTimeout(updateHomework,Math.min(remaining,60000));
        return;
      }
      const submitted = typeof currentRecord.homeworkText === 'string' && !!currentRecord.homeworkText.trim();
      hSummary.textContent = submitted ? 'Uyga vazifa · javob saqlangan' : 'Uyga vazifani topshirish';
      timing.textContent = submitted ? 'Javob faqat shu qurilma brauzerida saqlangan.' :
        '5 soat o‘tdi. Uyga vazifani bajardingizmi? Javobingizni shu yerga yozing.';
      reply.replaceChildren();
      const form = node('form'), label = node('label','Javobingiz'), field = node('textarea');
      field.maxLength = 3000;field.required = true;field.rows = 4;field.value = currentRecord.homeworkText || '';
      label.append(field);
      const button = node('button',submitted ? 'Javobni yangilash' : 'Javobni saqlash','gate451-action');
      button.type = 'submit';
      const saving = node('p','Javob o‘qituvchiga yuborilmaydi.','gate451-privacy');
      form.append(label,button,saving);
      form.onsubmit = e => {
        e.preventDefault();
        const value = field.value.trim();
        if (lesson !== current || !value || value.length > 3000) return;
        save(current.id,{...state(current.id),homeworkText:value});
        updateHomework();homework.open = true; hSummary.focus();announce(current.id);
      };
      reply.append(form);
      if (!submitted && !notified.has(current.id)) {
        notified.add(current.id);
        homework.open = true;
        if (typeof onReady === 'function') onReady(current);
      }
    }
    refreshHomework = updateHomework;
    updateHomework();
  }
  function open(which) {
    const id = which === 'homework' ? 'dars451-uy-vazifa' : 'dars451-test';
    const d = container.querySelector('#'+id);
    if (!d) return false;
    d.open = true;
    d.querySelector('summary').focus(); return true;
  }
  function openQuiz() { return open('quiz'); }
  function onVisible() { if (!doc.hidden && timer != null) refreshHomework?.(); }
  doc.addEventListener('visibilitychange',onVisible);
  return {
    getState, open,
    destroy() { this.clear(); doc.removeEventListener('visibilitychange',onVisible); },
    show(item) {
      if (lesson === item) return;
      lesson = validLesson(item) ? item : null;
      render();
    },
    finish(id) {
      if (!lesson || id !== lesson.id) return false;
      const progress = state(id);
      if (Number.isFinite(progress.completedAt)) return false;
      save(id,{...progress,completedAt:now()}); render(); announce(id); return true;
    },
    clear() { lesson = null; render(); }
  };
}
