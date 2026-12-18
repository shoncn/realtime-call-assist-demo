(function () {
  const module = document.querySelector('.content-module');
  const defaultContent = document.getElementById('default-content');
  const appointmentContent = document.getElementById('appointment-content');
  const customerFacts = document.getElementById('customer-key-facts');
  const trialPreferences = document.getElementById('trial-preferences');
  let previousMode = 'default';
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }
  function renderRows(rows) {
    return rows.filter(row => row.value).map(row => `<div><dt>${row.dimension ? `<b>${row.dimension}</b>` : ''}${row.label}</dt><dd${row.attention ? ' class="attention-value"' : ''}>${escapeHtml(row.value)}</dd></div>`).join('');
  }
  document.addEventListener('callassist:state', event => {
    const state = event.detail;
    const facts = state.facts;
    const mode = state.tool === 'schedule' ? 'schedule' : 'default';
    const motionConcern = state.history.some(turn => turn.speaker === 'customer' && turn.text.includes('电车坐着容易晕'));
    module.dataset.mode = mode;
    defaultContent.hidden = mode !== 'default';
    appointmentContent.hidden = mode !== 'schedule';
    const usage = facts.usage ? '通勤、家庭使用，长途较少' : '';
    const rows = state.dimension === 'E' ? [
      { dimension: 'E', label: '当前选择', value: '奥迪Q5L / 理想i6' },
      { dimension: 'C', label: '用车场景', value: usage },
      { dimension: 'E', label: '家充条件', value: facts.charging ? '有固定车位，可安装充电桩' : facts.parking },
      { dimension: 'E', label: '日常通勤', value: facts.commute }
    ] : [
      { dimension: 'L', label: '目标车型', value: facts.model },
      { dimension: 'C', label: '购车预算', value: facts.budget || '总预算待确认' },
      { dimension: 'C', label: '用车场景', value: usage },
      { dimension: 'L', label: '核心关注', value: motionConcern ? '听说电车会晕车，尚未体验' : '', attention: true }
    ];
    customerFacts.innerHTML = renderRows(rows);
    trialPreferences.innerHTML = mode === 'schedule' ? renderRows([
      { label: '意向车型', value: state.detectedAppointment.model },
      { label: '意向时间', value: facts.time },
      { label: '核心顾虑', value: motionConcern ? '听说电车会晕车，尚未体验' : '', attention: true }
    ]) : '';
    if (previousMode !== mode) document.querySelector('.call-content').scrollTop = 0;
    previousMode = mode;
    document.getElementById('phone-caption').textContent = state.ended ? '通话已结束 · 保留客户与跟进信息' : mode === 'schedule' ? '预约形态：试驾偏好 + 车辆排程' : '默认形态：客户信息 + 策略探需 + 当前问题QA';
  });
})();
