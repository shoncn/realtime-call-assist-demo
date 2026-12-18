(function (root) {
  const strategyUrl = 'https://li.feishu.cn/wiki/FXFAwovbmiPIyLkiONDc5KC2nFg?sheet=M346hy';
  const groups = {
    E: {
      focus: '引导客户了解电车优势，解决能源选择顾虑。',
      strategies: [
        { text: '算通勤油费、电费，帮客户比较用车成本。', source: '02-03-01 · 日常用车费用' },
        { text: '能装桩，就讲清在家充电，不用专门跑充电站。', source: '02-01-02 · 家用充电桩安装条件' },
        { text: '按通勤里程估算多久充一次，让客户判断是否省事。', source: '01-01-01 · 实际续航与行程适配' }
      ]
    },
    L: {
      focus: '结合通勤、家用和预算，帮客户判断i6是否合适。',
      strategies: [
        { text: '用续航、空间对照用车需求，判断i6是否合适。', source: '04-01-01 · 本品车型适配选择' },
        { text: '邀客户和家人试驾，判断开着、坐着舒不舒服。', source: '00-01-01 · 正向表达分支' }
      ]
    }
  };
  const phases = [
    { index: 0, title: '回访开场', subtitle: '问客户有没有想好选择', insight: '之前已了解Q5L与i6之间的犹豫，本次回访继续沟通。', trigger: '客户还没想好选哪款' },
    { index: 1, title: '探需与续航', subtitle: '家充、通勤与续航QA', insight: '车位、装桩、通勤依次明确。客户问到续航时显示QA，E建议不变。', trigger: 'i6充一次电能跑多少公里？' },
    { index: 2, title: '车型建议', subtitle: '从能源取舍转到i6选择', insight: '沿用已了解的通勤与家用条件，进入i6车型比较，切换到L建议。', trigger: '结合已明确的用车条件推荐i6' },
    { index: 3, title: '价格QA', subtitle: '一个问题，多个答案', insight: '价格问题覆盖续航QA，展示车价与限时权益两条答案。', trigger: '那价格呢，i6多少钱？' },
    { index: 4, title: '晕车与邀约', subtitle: '亲自试驾，判断舒不舒服', insight: '客户只是听说电车会晕，还没体验过。通过亲自驾驶、乘坐来判断。', trigger: '我听人说电车坐着容易晕' },
    { index: 5, title: '预约排程', subtitle: '选日期、车系、车辆与时段', insight: '客户同意试驾，14点或15点还需确认。演示预选14点空闲车辆，由专家核对后确认。', trigger: '同意试驾，开始安排时间' },
    { index: 6, title: '通话结束', subtitle: '复述安排，结束本轮沟通', insight: '保留本次演示确认结果，不连接真实门店资源。', trigger: '专家已确认试驾安排' }
  ];
  const turns = [
  {
    "phase": 0,
    "speaker": "expert",
    "text": "喂，张先生您好，我是理想这边的。您现在说话方便吗？"
  },
  {
    "phase": 0,
    "speaker": "customer",
    "text": "方便，你说。"
  },
  {
    "phase": 0,
    "speaker": "expert",
    "text": "上回您说在奥迪Q5L和理想i6之间选，我今天回访一下。这两天有没有想好，更倾向哪一款了？"
  },
  {
    "phase": 0,
    "speaker": "customer",
    "text": "还没呢，还是没想好。"
  },
  {
    "phase": 0,
    "speaker": "expert",
    "text": "明白，那咱们先不急着定哪款。"
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "您家里平时停车，有固定车位吗？"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "有，家里有自己的车位。",
    "facts": {
      "parking": "有固定车位"
    }
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "那充电桩这块，能不能装？"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "问过，可以装。",
    "facts": {
      "charging": "客户反馈可安装充电桩"
    }
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "那家里充电这件事就有条件了。您平时主要是上下班开，还是长途多一点？"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "主要上下班，平时家里用用，长途不算多。",
    "facts": {
      "usage": "日常通勤与家庭使用，长途较少"
    }
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "上下班来回，大概多少公里？"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "来回差不多20公里。",
    "facts": {
      "commute": "上下班往返约20km"
    }
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "按您这个用法，电车确实值得考虑。家里能充，晚上回来停好车就能补电，不用每次专门跑出去找充电站。费用这块，也会比油车节省。"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "我就是想平时开着省一点。所以才考虑买个电车，毕竟油车开着熟悉。"
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "对，您每天来回20公里，通勤距离不算长，大概一周充一次就行，也不麻烦。"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "i6充一次电能跑多少公里？",
    "qa": "range"
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "2026款i6，后驱版官方CLTC续航是780公里，四驱版是710公里。"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "嗯，那我每天来回20公里，应该不用太担心吧？"
  },
  {
    "phase": 1,
    "speaker": "expert",
    "text": "您每天来回20公里，家里也能充，大多数情况可以满足一周一充的频率。"
  },
  {
    "phase": 1,
    "speaker": "customer",
    "text": "明白，那挺好的。"
  },
  {
    "phase": 2,
    "speaker": "expert",
    "text": "是的，所以理想i6无论预算、空间还是充电便捷性都符合您的需求。",
    "facts": {
      "energy": "按纯电候选继续比较",
      "model": "理想i6"
    }
  },
  {
    "phase": 3,
    "speaker": "customer",
    "text": "那价格呢，i6多少钱？",
    "qa": "price"
  },
  {
    "phase": 3,
    "speaker": "expert",
    "text": "2026款i6官方发布的标配车价是24.98万。您有没有想过，整台车办下来大概控制在什么范围？咱们看总支出，不只看车价。"
  },
  {
    "phase": 3,
    "speaker": "customer",
    "text": "这个价位我可以考虑，预算还没卡得那么死。",
    "facts": {
      "budget": "可考虑当前车价，预算上限未定"
    }
  },
  {
    "phase": 4,
    "speaker": "customer",
    "text": "还有个事，我听人说电车坐着容易晕。i6会不会也这样？我就有点担心这个。"
  },
  {
    "phase": 4,
    "speaker": "expert",
    "text": "明白，您自己试过i6没有，还是主要听别人说的？"
  },
  {
    "phase": 4,
    "speaker": "customer",
    "text": "主要听别人说的，我自己还没试过。"
  },
  {
    "phase": 4,
    "speaker": "expert",
    "text": "那这个咱们可以来店里试一圈，自己开一段，再坐一段，感受一下平时起步、减速和乘坐舒不舒服。如果家里人也一起用车，也可以一块来试。体验完，再决定i6适不适合。"
  },
  {
    "phase": 4,
    "speaker": "customer",
    "text": "嗯，这样也好。",
    "facts": {
      "consent": "愿意到店试驾"
    }
  },
  {
    "phase": 4,
    "speaker": "expert",
    "text": "好，那您明天下午2点或者3点有空方便过来？"
  },
  {
    "phase": 5,
    "speaker": "customer",
    "text": "可以。",
    "appointment": {
      "date": "2026-12-19",
      "time": "14:00",
      "model": "理想i6",
      "tentative": true
    },
    "facts": {
      "time": "12月19日，14点或15点待确认"
    }
  },
  {
    "phase": 5,
    "speaker": "expert",
    "text": "好，我确认一下。"
  },
  {
    "phase": 6,
    "speaker": "expert",
    "text": "张先生，已经确认好了，明天下午两点试i6。到时候您和家人直接过来店里就行。"
  },
  {
    "phase": 6,
    "speaker": "customer",
    "text": "好，那明天见。"
  },
  {
    "phase": 6,
    "speaker": "expert",
    "text": "好，明天见，不打扰您了，再见。"
  },
  {
    "phase": 6,
    "speaker": "customer",
    "text": "再见。"
  }
];
  const answers = {
    range: { question: '理想i6续航多少？', answers: ['2026款后驱版CLTC续航780km，四驱版710km。'] },
    price: { question: 'i6多少钱？', answers: ['标配车价24.98万元，选配、保险等费用另算。', '12月1日—31日下单，限时现金减免10,000元。'] }
  };
  const dates = ['2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23'];
  const times = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
  const models = ['理想i6', '理想i8', '理想i9'];
  const vehicles = [
    { plate: '黑ADM8978', model: '理想i6', occupied: ['11:00', '15:00'] },
    { plate: '黑ADE1775', model: '理想i6', occupied: ['10:00', '14:00'] }
  ];

  function createSession() {
    return { cursor: -1, selection: null, selectionDate: null, selectedModel: '理想i6', autoSelected: false, reservation: null, earlyEnded: false };
  }

  function snapshot(session) {
    const history = turns.slice(0, session.cursor + 1);
    const phaseIndex = history.at(-1)?.phase ?? 0;
    const dimension = phaseIndex < 2 ? 'E' : 'L';
    const phase = { ...phases[phaseIndex], dimension, label: dimension === 'E' ? '能源选择' : '车型选择' };
    const facts = Object.assign({}, ...history.map(turn => turn.facts || {}));
    const question = history.findLast(turn => turn.qa)?.qa;
    const qa = question && phaseIndex <= 3 ? [answers[question]] : [];
    const detectedAppointment = history.findLast(turn => turn.appointment)?.appointment || null;
    const ended = session.earlyEnded || session.cursor === turns.length - 1;
    const needs = [];
    if (dimension === 'E') {
      if (!facts.parking && !facts.charging) needs.push('家里有固定车位吗？能装充电桩吗？');
      else if (!facts.charging) needs.push('能装充电桩吗？');
      if (!facts.commute) needs.push('通勤往返多少公里？');
    } else if (!facts.budget) needs.push('整车办下来，最多能接受多少钱？');
    const needTags = [
      { text: '是否有固定车位', resolved: Boolean(facts.parking), answer: facts.parking },
      { text: '能否满足装桩条件', resolved: Boolean(facts.charging), answer: facts.charging },
      { text: '通勤往返多少公里', resolved: Boolean(facts.commute), answer: facts.commute }
    ];
    if (dimension === 'L') needTags.push({ text: '整车预算最多多少', resolved: false, answer: facts.budget });
    const tool = ended || session.reservation ? 'idle' : detectedAppointment ? 'schedule' : qa.length ? 'qa' : 'idle';
    return { phaseIndex, phase, dimension, ...groups[dimension], facts, qa, needs, needTags, history, detectedAppointment, ended, tool, progress: history.length / turns.length, seconds: history.length * 7 };
  }

  function isAvailable(date, plate, time) {
    const vehicle = vehicles.find(entry => entry.plate === plate);
    return dates.includes(date) && times.includes(time) && Boolean(vehicle) && !vehicle.occupied.includes(time);
  }

  function syncSelection(session) {
    const appointment = snapshot(session).detectedAppointment;
    if (!appointment) {
      session.selection = null;
      session.selectionDate = null;
      session.selectedModel = '理想i6';
      session.autoSelected = false;
      session.reservation = null;
    } else if (!session.selectionDate) {
      session.selectionDate = appointment.date;
      session.selectedModel = appointment.model;
      const vehicle = vehicles.find(entry => entry.model === appointment.model && isAvailable(appointment.date, entry.plate, appointment.time));
      if (vehicle) {
        session.selection = { date: appointment.date, time: appointment.time, model: appointment.model, plate: vehicle.plate };
        session.autoSelected = true;
      }
    }
  }

  function seekPhase(session, phaseIndex) {
    if (!phases[phaseIndex]) return { ok: false };
    if (phaseIndex === 6 && !session.reservation) return { ok: false, requiresConfirmation: true };
    session.cursor = turns.findLastIndex(turn => turn.phase === phaseIndex);
    session.earlyEnded = false;
    syncSelection(session);
    return { ok: true };
  }

  function advance(session) {
    if (snapshot(session).ended) return { ok: false };
    if (turns[session.cursor + 1].phase === 6 && !session.reservation) return { ok: false, requiresConfirmation: true };
    session.cursor += 1;
    syncSelection(session);
    return { ok: true };
  }

  function selectSlot(session, date, plate, time) {
    const state = snapshot(session);
    const vehicle = vehicles.find(entry => entry.plate === plate);
    if (state.ended || !state.detectedAppointment || session.reservation || !isAvailable(date, plate, time) || vehicle.model !== session.selectedModel) return { ok: false };
    session.selection = { date, plate, time, model: vehicle.model };
    session.selectionDate = date;
    session.autoSelected = false;
    return { ok: true };
  }

  function selectDate(session, date) {
    const state = snapshot(session);
    if (state.ended || !state.detectedAppointment || session.reservation || !dates.includes(date)) return { ok: false };
    session.selectionDate = date;
    session.selection = null;
    session.autoSelected = false;
    return { ok: true };
  }

  function selectModel(session, model) {
    const state = snapshot(session);
    if (state.ended || !state.detectedAppointment || session.reservation || !models.includes(model)) return { ok: false };
    session.selectedModel = model;
    session.selection = null;
    session.autoSelected = false;
    return { ok: true };
  }

  function confirmAppointment(session) {
    const selection = session.selection;
    if (snapshot(session).ended || session.reservation || !selection || !isAvailable(selection.date, selection.plate, selection.time) || selection.model !== session.selectedModel) return { ok: false };
    session.reservation = { ...selection };
    return { ok: true };
  }

  function endCall(session) {
    session.earlyEnded = true;
  }

  const api = { createSession, snapshot, seekPhase, advance, selectDate, selectModel, selectSlot, confirmAppointment, endCall, isAvailable, phases, turns, dates, times, models, vehicles, strategyUrl };
  root.CallAssistDemo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
