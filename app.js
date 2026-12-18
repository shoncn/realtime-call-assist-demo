(function () {
  const demo = globalThis.CallAssistDemo;
  let session = demo.createSession();
  let playing = false;
  let typingTimer = null;
  let pauseTimer = null;
  let toastTimer = null;
  let stream = null;
  let activePlate = '';
  let previousSuggestionKey = '';
  const needTagElements = new Map();
  const elements = Object.fromEntries(['phase-nav', 'play', 'next', 'restart', 'speed', 'playback-status', 'story-progress', 'call-timer', 'hangup', 'asr-status', 'asr-log', 'dimension', 'dimension-label', 'focus', 'strategy-list', 'need-list', 'tool-title', 'tool-body', 'phone-caption', 'context-heading', 'context-insight', 'context-trigger', 'customer-facts', 'strategy-sources', 'toast'].map(id => [id, document.getElementById(id)]));
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  }
  function notify(message) {
    clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add('visible');
    toastTimer = setTimeout(() => elements.toast.classList.remove('visible'), 2600);
  }
  function stopPlayback(discard = false) {
    playing = false;
    clearTimeout(typingTimer);
    clearTimeout(pauseTimer);
    if (discard) stream = null;
  }
  function formatDate(date) {
    const [, month, day] = date.split('-');
    return `${Number(month)}月${Number(day)}日`;
  }
  function formatRange(time) {
    return `${time}–${String(Number(time.slice(0, 2)) + 1).padStart(2, '0')}:00`;
  }
  function turnText(index) {
    const booking = session.reservation;
    if (booking && index === 33 && (booking.date !== '2026-12-19' || booking.time !== '14:00')) return `张先生，已经确认好了，${formatDate(booking.date)}${booking.time}试${booking.model}。到时候您和家人直接过来店里就行。`;
    if (booking && index === 34 && booking.date !== '2026-12-19') return '好，那到时候见。';
    return demo.turns[index].text;
  }
  function renderControls(state) {
    elements['phase-nav'].innerHTML = demo.phases.map(phase => `<button class="phase-button ${phase.index === state.phaseIndex ? 'active' : phase.index < state.phaseIndex ? 'done' : ''}" data-phase="${phase.index}" ${phase.index === 6 && !session.reservation ? 'disabled' : ''} ${phase.index === state.phaseIndex ? 'aria-current="step"' : ''}><span class="phase-number">${phase.index < state.phaseIndex ? icon('check') : String(phase.index + 1).padStart(2, '0')}</span><span><strong>${phase.title}</strong><small>${phase.subtitle}</small></span></button>`).join('');
    elements.play.innerHTML = `${icon(playing ? 'pause' : 'play')}<span>${playing ? '暂停播放' : stream ? '继续播放' : '播放故事'}</span>`;
    elements.play.disabled = state.ended;
    elements.next.innerHTML = `${icon('next')}<span>下一句</span>`;
    elements.next.disabled = state.ended || Boolean(stream);
    elements.restart.innerHTML = `${icon('reset')}重新开始`;
    elements['story-progress'].style.width = `${state.progress * 100}%`;
    elements['playback-status'].textContent = state.ended ? '本轮演示已结束' : playing ? '正在逐字转写' : state.phaseIndex === 5 && !session.reservation ? '等待专家确认预约' : `第 ${state.phaseIndex + 1} / 7 个阶段`;
  }
  function renderAsr() {
    const latestIndex = stream ? stream.index - 1 : session.cursor - 1;
    const entries = [];
    if (latestIndex >= 0) entries.push({ turn: demo.turns[latestIndex], text: turnText(latestIndex) });
    if (stream) entries.push({ turn: demo.turns[stream.index], text: stream.characters.slice(0, stream.count).join(''), typing: true });
    else if (session.cursor >= 0) entries.push({ turn: demo.turns[session.cursor], text: turnText(session.cursor) });
    elements['asr-log'].innerHTML = entries.length ? `<div class="asr-track">${entries.map(entry => `<div class="asr-turn"><span class="speaker">${entry.turn.speaker === 'customer' ? '客户' : '专家'}：</span>${escapeHtml(entry.text)}${entry.typing ? '<span class="typing-caret" aria-hidden="true"></span>' : ''}</div>`).join('')}</div>` : '<span class="asr-placeholder">等待通话开始…</span>';
    elements['asr-log'].scrollTop = elements['asr-log'].scrollHeight;
  }
  function renderNeedTags(tags) {
    for (const [text, entry] of needTagElements) {
      if (!tags.some(tag => tag.text === text)) {
        entry.element.remove();
        needTagElements.delete(text);
      }
    }
    for (const tag of tags) {
      let entry = needTagElements.get(tag.text);
      if (!entry) {
        entry = { element: document.createElement('li'), resolved: undefined, completed: false };
        needTagElements.set(tag.text, entry);
        entry.element.addEventListener('animationend', event => {
          if (event.animationName !== 'resolve-need-tag' || !entry.resolved || needTagElements.get(tag.text) !== entry) return;
          entry.completed = true;
          entry.element.remove();
          document.querySelector('.needs-row').hidden = !elements['need-list'].childElementCount;
        });
      }
      if (!tag.resolved) entry.completed = false;
      if (entry.resolved !== tag.resolved) {
        entry.element.innerHTML = `${tag.resolved ? icon('check') : ''}${escapeHtml(tag.text)}`;
        entry.element.classList.toggle('resolved', tag.resolved);
        entry.resolved = tag.resolved;
      }
      entry.element.title = tag.answer || tag.text;
      entry.element.setAttribute('aria-label', `${tag.text}，${tag.resolved ? '已确认' : '待确认'}`);
      if (!entry.completed && !elements['need-list'].contains(entry.element)) elements['need-list'].append(entry.element);
    }
    document.querySelector('.needs-row').hidden = !elements['need-list'].childElementCount;
  }
  function renderSchedule() {
    const booking = session.reservation;
    const selection = booking || session.selection;
    const date = session.selectionDate || '2026-12-19';
    const vehicles = demo.vehicles.filter(vehicle => vehicle.model === session.selectedModel);
    if (!vehicles.some(vehicle => vehicle.plate === activePlate)) activePlate = vehicles[0]?.plate || '';
    const vehicle = vehicles.find(entry => entry.plate === activePlate);
    elements['tool-body'].innerHTML = `<div class="schedule"><div class="schedule-fields"><label>车系<select id="schedule-model" aria-label="选择试驾车系" ${booking ? 'disabled' : ''}>${demo.models.map(model => `<option value="${model}" ${model === session.selectedModel ? 'selected' : ''}>${model}</option>`).join('')}</select></label><label>日期<input id="schedule-date" type="date" aria-label="选择试驾日期" value="${date}" min="${demo.dates[0]}" max="${demo.dates.at(-1)}" ${booking ? 'disabled' : ''}></label></div>
      ${vehicle ? `<div class="vehicle-tabs" role="tablist" aria-label="试驾车辆">${vehicles.map(entry => `<button role="tab" id="tab-${entry.plate}" data-vehicle="${entry.plate}" aria-selected="${entry.plate === activePlate}" aria-controls="vehicle-panel" ${booking && entry.plate !== booking.plate ? 'disabled' : ''}>${entry.plate}</button>`).join('')}</div><div class="vehicle-card" id="vehicle-panel" role="tabpanel" aria-labelledby="tab-${vehicle.plate}"><div class="slot-grid">${demo.times.map(time => {
        const available = demo.isAvailable(date, vehicle.plate, time);
        const selected = selection?.date === date && selection?.plate === vehicle.plate && selection?.time === time;
        return `<button class="slot ${available ? 'free' : 'occupied'} ${selected ? 'selected' : ''}" data-plate="${vehicle.plate}" data-time="${time}" ${!available || booking ? 'disabled' : ''} aria-pressed="${selected}" aria-label="${vehicle.plate} ${formatRange(time)} ${available ? '空闲' : '已占用'}">${time}${selected ? icon('check') : ''}</button>`;
      }).join('')}</div></div>` : '<div class="schedule-empty">演示暂未配置该车系车辆</div>'}
      <div class="booking-summary">${selection ? `<strong>${formatDate(selection.date)} ${formatRange(selection.time)}</strong><span>${selection.plate} · ${booking ? '已确认' : '待确认'}</span>` : '<span>请选择空闲时段</span>'}</div><button id="confirm-booking" class="confirm-button" ${booking || !selection ? 'disabled' : ''}>${icon('check')}${booking ? '预约已确认' : '确认试驾预约'}</button></div>`;
  }
  function renderTool(state) {
    const tool = document.querySelector('.dynamic-tool');
    tool.hidden = state.tool === 'idle';
    tool.querySelector('.schedule-legend').hidden = state.tool !== 'schedule';
    if (tool.hidden) { elements['tool-body'].innerHTML = ''; return; }
    elements['tool-title'].textContent = state.tool === 'qa' ? 'QA小抄' : '试驾预约';
    if (state.tool === 'schedule') renderSchedule();
    else {
      const answer = state.qa[0];
      elements['tool-body'].innerHTML = `<article class="qa-card"><h3>${escapeHtml(answer.question)}</h3><div class="qa-answers">${answer.answers.map(text => `<p class="qa-answer">${escapeHtml(text)}</p>`).join('')}</div>${answer.source ? `<small>${escapeHtml(answer.source)}</small>` : ''}</article>`;
    }
  }
  function render() {
    const state = demo.snapshot(session);
    renderControls(state);
    elements['call-timer'].textContent = `${String(Math.floor(state.seconds / 60)).padStart(2, '0')}:${String(state.seconds % 60).padStart(2, '0')}`;
    elements.hangup.innerHTML = `${icon('phone')}<span>${state.ended ? '已结束' : '挂断'}</span>`;
    elements.hangup.disabled = state.ended;
    elements['asr-status'].textContent = state.ended ? '转写已结束' : '实时转写中';
    renderAsr();
    const suggestionKey = JSON.stringify([state.dimension, state.needTags]);
    if (previousSuggestionKey !== suggestionKey) {
      elements.dimension.textContent = state.dimension;
      elements['dimension-label'].textContent = state.phase.label;
      elements.focus.textContent = state.focus;
      elements['strategy-list'].innerHTML = state.strategies.map(strategy => `<li title="${escapeHtml(strategy.source)}">${escapeHtml(strategy.text)}</li>`).join('');
      renderNeedTags(state.needTags);
      previousSuggestionKey = suggestionKey;
    }
    document.querySelector('.phone-screen').classList.toggle('is-schedule', state.tool === 'schedule');
    renderTool(state);
    elements['phone-caption'].textContent = state.ended ? '本轮通话已结束 · 预约仅为本地演示' : state.tool === 'schedule' ? '自动预选空闲时段，专家核对后确认' : state.tool === 'qa' ? '当前问题的答案，随下一问题替换' : '默认E建议，进入车型比较后只切换一次';
    elements['context-heading'].textContent = state.phase.title;
    elements['context-insight'].textContent = state.phase.insight;
    elements['context-trigger'].textContent = state.phase.trigger;
    renderCustomerFacts(state.facts);
    elements['strategy-sources'].innerHTML = state.strategies.map(strategy => `<li>${escapeHtml(strategy.source)}</li>`).join('');
    document.dispatchEvent(new CustomEvent('callassist:state', { detail: state }));
  }
  function renderCustomerFacts(facts) {
    const labels = { parking: '停车条件', charging: '装桩条件', commute: '日常通勤', usage: '用车用途', energy: '能源方向', model: '候选车型', budget: '预算条件', consent: '体验意愿', time: '试驾时间' };
    const groups = [
      { dimension: 'C', keys: ['usage', 'budget', 'parking'] },
      { dimension: 'E', keys: ['energy', 'charging', 'commute'] },
      { dimension: 'L', keys: ['model'] },
      { dimension: 'N', keys: [], empty: '暂未明确购车时间' }
    ];
    const renderItems = keys => keys.filter(key => facts[key]).map(key => `<div class="fact-item"><dt>${labels[key]}</dt><dd>${escapeHtml(facts[key])}</dd></div>`).join('');
    const content = groups.map(group => {
      const items = renderItems(group.keys);
      return `<section class="fact-dimension" data-fact-dimension="${group.dimension}" aria-label="${group.dimension}客户情况"><h3 class="fact-dimension-title">${group.dimension}</h3>${items ? `<dl>${items}</dl>` : `<div class="fact-empty">${group.empty || '随客户沟通逐步明确'}</div>`}</section>`;
    }).join('');
    const arrangements = renderItems(['consent', 'time']);
    elements['customer-facts'].innerHTML = content + (arrangements ? `<section class="fact-dimension fact-auxiliary" data-fact-dimension="auxiliary" aria-label="辅助记录，非CELN阶段"><h3 class="fact-dimension-title">辅助记录<span>非CELN阶段</span></h3><dl>${arrangements}</dl></section>` : '');
  }
  function continueTyping() {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
      if (!stream) return;
      stream.count += 1;
      renderAsr();
      if (stream.count < stream.characters.length) return continueTyping();
      const commit = stream.commit;
      stream = null;
      if (commit) demo.advance(session);
      const state = demo.snapshot(session);
      if (state.ended || demo.turns[session.cursor + 1]?.phase === 6 && !session.reservation) stopPlayback();
      render();
      if (playing) pauseTimer = setTimeout(startNext, 650 / Number(elements.speed.value));
    }, 104 / Number(elements.speed.value));
  }
  function startNext() {
    const nextIndex = session.cursor + 1;
    if (demo.snapshot(session).ended) return;
    if (demo.turns[nextIndex].phase === 6 && !session.reservation) {
      stopPlayback();
      notify('核对车辆和时段后，请先确认预约。');
      return render();
    }
    stream = { index: nextIndex, characters: Array.from(turnText(nextIndex)), count: 0, commit: true };
    renderControls(demo.snapshot(session));
    renderAsr();
    continueTyping();
  }
  elements.play.addEventListener('click', () => {
    if (playing) stopPlayback();
    else { playing = true; if (stream) continueTyping(); else startNext(); }
    renderControls(demo.snapshot(session));
  });
  elements.next.addEventListener('click', () => { stopPlayback(); startNext(); });
  elements.speed.addEventListener('change', () => {
    if (!playing) return;
    if (stream) continueTyping();
    else { clearTimeout(pauseTimer); pauseTimer = setTimeout(startNext, 650 / Number(elements.speed.value)); }
  });
  elements['phase-nav'].addEventListener('click', event => {
    const button = event.target.closest('[data-phase]');
    if (!button || button.disabled) return;
    stopPlayback(true);
    demo.seekPhase(session, Number(button.dataset.phase));
    activePlate = session.selection?.plate || '';
    if (!demo.snapshot(session).ended) stream = { index: session.cursor, characters: Array.from(turnText(session.cursor)), count: 0, commit: false };
    render();
    if (stream) continueTyping();
  });
  elements.restart.addEventListener('click', () => { stopPlayback(true); session = demo.createSession(); activePlate = ''; previousSuggestionKey = ''; needTagElements.clear(); elements['need-list'].innerHTML = ''; render(); });
  elements.hangup.addEventListener('click', () => { stopPlayback(true); demo.endCall(session); render(); });
  elements['tool-body'].addEventListener('change', event => {
    if (event.target.id === 'schedule-date') {
      if (demo.selectDate(session, event.target.value).ok) { stopPlayback(); render(); }
    } else if (event.target.id === 'schedule-model') {
      if (demo.selectModel(session, event.target.value).ok) { stopPlayback(); activePlate = ''; render(); }
    }
  });
  elements['tool-body'].addEventListener('click', event => {
    const tab = event.target.closest('[data-vehicle]');
    const slot = event.target.closest('[data-plate][data-time]');
    const confirm = event.target.closest('#confirm-booking');
    if (tab && !tab.disabled) { activePlate = tab.dataset.vehicle; renderSchedule(); }
    else if (slot && !slot.disabled) { stopPlayback(); if (demo.selectSlot(session, session.selectionDate, slot.dataset.plate, slot.dataset.time).ok) render(); }
    else if (confirm && !confirm.disabled && demo.confirmAppointment(session).ok) { stopPlayback(); activePlate = session.reservation.plate; render(); notify('演示预约已确认，可以继续通话。'); }
  });
  render();
})();
