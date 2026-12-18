(function () {
  const module = document.querySelector('.content-module');
  const defaultContent = document.getElementById('default-content');
  const appointmentContent = document.getElementById('appointment-content');
  const trialPreferences = document.getElementById('trial-preferences');
  let previousMode = 'default';
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
  function renderRows(rows) {
    return rows.filter(row => row.value).map(row => `<div><dt>${row.label}</dt><dd${row.attention ? ' class="attention-value"' : ''}>${escapeHtml(row.value)}</dd></div>`).join('');
  }
  document.addEventListener('callassist:state', event => {
    const state = event.detail;
    const facts = state.facts;
    const mode = state.tool === 'schedule' ? 'schedule' : 'default';
    const motionConcern = state.history.some(turn => turn.speaker === 'customer' && turn.text.includes('电车坐着容易晕'));
    module.dataset.mode = mode;
    defaultContent.hidden = mode !== 'default';
    appointmentContent.hidden = mode !== 'schedule';
    trialPreferences.innerHTML = mode === 'schedule' ? renderRows([
      { label: '意向车型', value: state.detectedAppointment.model },
      { label: '意向时间', value: facts.time },
      { label: '核心顾虑', value: motionConcern ? '听说电车会晕车，尚未体验' : '', attention: true }
    ]) : '';
    if (previousMode !== mode) document.querySelector('.call-content').scrollTop = 0;
    previousMode = mode;
    document.getElementById('phone-caption').textContent = state.ended ? '通话已结束 · 保留跟进建议' : mode === 'schedule' ? '预约形态：试驾偏好卡 + 车辆排程卡' : '默认形态：客户与跟进卡 + 当前问题QA卡';
  });
})();
