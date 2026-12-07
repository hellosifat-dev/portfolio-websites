// Prototype player: renders a client interface inside a device frame and plays
// its flow like a clickable prototype (tap, transition, hold), with optional
// designer spec annotations. Used on home, the work index and case studies.

export const DEV = {
  phone: { w: 320, h: 660, sx: 10, sy: 10, sw: 300, sh: 640 },
  browser: { w: 900, h: 600, sx: 0, sy: 36, sw: 900, sh: 564 },
  watch: { w: 236, h: 420, sx: 20, sy: 110, sw: 196, sh: 240 },
  tablet: { w: 800, h: 580, sx: 20, sy: 20, sw: 760, sh: 540 },
};

const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const sb = (t = '9:41') => `<div class="u-sb"><span>${t}</span><span class="bat"><i></i><i></i><i></i><b></b></span></div>`;
const check = '<svg class="u-check" viewBox="0 0 84 84"><circle cx="42" cy="42" r="40"/><path d="M26 43l11 11 21-23"/></svg>';
const bars = (hs, on) => hs.map((h, i) => `<i class="${i === on ? 'on' : ''}" style="height:${h}%"></i>`).join('');
const tabs = (n = 0) => `<div class="u-tabs">${[0, 1, 2, 3].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;

// ---------- screen designs ----------
const S = {
  ledger: {
    home: () => `${sb()}<div class="u">
      <div class="u-row u-sp" style="margin-bottom:16px"><div><small>Tuesday, 8 December</small><b style="font-size:17px">Morning, Ana</b></div><span style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#C7CFF5,#8D9BE6)"></span></div>
      <div class="lg-bal"><small>Available to spend</small><div class="amt">€8,256.40</div><small>€4,224 kept aside for tax</small><div class="lg-bars">${bars([40, 55, 35, 70, 50, 92, 30], 5)}</div></div>
      <div class="u-row u-sp" style="margin:18px 0 4px"><b style="font-size:14px">Needs attention</b><small>3 invoices</small></div>
      <div class="u-li lg-hot"><span class="u-ic" style="background:#E5EEDD;color:#4C6A36">P</span><div><b>Pareto Health</b><small>6 days overdue</small></div><b>€2,850</b></div>
      <div class="u-li"><span class="u-ic" style="background:#F6E7CF;color:#9A5E12">F</span><div><b>Fieldnote</b><small>Due Friday</small></div><b>€1,900</b></div>
      <div class="u-li"><span class="u-ic" style="background:#E3E7FA;color:#2A44C7">H</span><div><b>Halden Studio</b><small>Paid yesterday</small></div><span class="u-pill u-ok">Paid</span></div>
    </div>${tabs(0)}`,
    invoice: () => `${sb()}<div class="u">
      <div style="color:var(--ua);font-weight:600;margin-bottom:14px">‹ Invoices</div>
      <small>Invoice 2026-114</small><div class="u-t" style="font-size:30px;margin:2px 0 10px">Pareto Health</div>
      <div class="u-t" style="font-size:40px">€2,850.00</div>
      <span class="u-pill u-due" style="margin:10px 0 16px">6 days overdue</span>
      <div class="u-li"><div><small>Project</small>Clinic app, phase 2</div></div>
      <div class="u-li"><div><small>Issued</small>2 November</div><div><small>Due</small>23 November</div></div>
      <div class="u-li"><div><small>Activity</small>Opened 3 times, last on Friday</div></div>
      <div style="position:absolute;left:16px;right:16px;top:466px"><div class="u-btn">Send a reminder</div><div class="u-btn ghost" style="margin-top:8px">Call Marta Vieira</div></div>
    </div>`,
    remind: () => `<div class="u-scrim"></div><div class="u-sheet" style="height:262px"><div class="grab"></div>
      <div class="u-t" style="font-size:22px;margin-bottom:12px">Send a polite reminder</div>
      <div class="u-radio on"><i></i><div><b>Today, 10:00</b><small>Marta usually replies in the morning</small></div></div>
      <div class="u-radio"><i></i><b>Tomorrow, 09:00</b></div>
      <div class="u-btn" style="margin-top:10px">Schedule reminder</div></div>`,
    done: () => `${sb()}<div class="u" style="display:grid;place-content:center;justify-items:center;text-align:center;gap:14px;padding-inline:30px">
      ${check}<div class="u-t" style="font-size:28px">Reminder scheduled</div>
      <p class="u-m" style="font-size:14px;line-height:1.45">Marta gets a friendly note today at 10:00. We will tell you when she opens it.</p>
      <div class="u-btn ghost" style="width:200px;margin-top:6px">Back to invoices</div></div>`,
  },
  'atlas-rail': {
    search: () => `<div class="u">
      <div class="ar-top"><span class="ar-logo"><i></i>Atlas Rail</span><span class="u-m">Trips &nbsp; Help &nbsp; Account</span></div>
      <div class="u-t" style="font-size:44px;margin-bottom:22px">Where to next?</div>
      <div class="ar-search"><div><small>From</small>Porto Campanhã</div><div><small>To</small>Lisboa Oriente</div><div><small>When</small>Fri 18 Dec</div><div><small>Who</small>1 adult, railcard</div><div class="go">Search</div></div>
      <div class="u-row" style="margin:30px 0 12px"><b>Recent trips</b></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
        <div class="u-card"><b>Porto to Lisboa</b><small>Last Friday, 08:39</small></div>
        <div class="u-card"><b>Lisboa to Coimbra</b><small>2 December</small></div>
        <div class="u-card"><b>Lisboa to Faro</b><small>November</small></div></div>
      <svg viewBox="0 0 836 120" style="margin-top:26px;width:100%" fill="none"><path d="M0 90 C120 90 160 30 300 34 S520 96 640 70 S780 20 836 24" stroke="#E6E0D3" stroke-width="3"/><path d="M0 90 C120 90 160 30 300 34 S520 96 640 70" stroke="#F3C318" stroke-width="3"/><circle cx="300" cy="34" r="7" fill="#fff" stroke="#17171A" stroke-width="3"/><circle cx="640" cy="70" r="7" fill="#fff" stroke="#17171A" stroke-width="3"/></svg>
    </div>`,
    results: () => `<div class="u">
      <div class="ar-top"><span class="ar-logo"><i></i>Atlas Rail</span><span class="u-m">Porto Campanhã to Lisboa Oriente, Fri 18 Dec</span></div>
      <div class="u-t" style="font-size:30px;margin-bottom:16px">Pick a train</div>
      <div class="ar-train"><b>07:12</b><span class="ar-track"></span><b>09:58</b><span class="u-m">2h 46</span><span class="ar-fare"><b>€24.90</b><small>Changeable</small></span></div>
      <div class="ar-train sel"><b>08:39</b><span class="ar-track"></span><b>11:20</b><span class="u-m">2h 41</span><span class="ar-fare"><b>€19.40</b><small>Cheapest, fixed</small></span></div>
      <div class="ar-train"><b>10:09</b><span class="ar-track"></span><b>12:51</b><span class="u-m">2h 42</span><span class="ar-fare"><b>€31.00</b><small>Flexible</small></span></div>
      <div class="ar-train"><b>12:39</b><span class="ar-track"></span><b>15:20</b><span class="u-m">2h 41</span><span class="ar-fare"><b>€22.10</b><small>Changeable</small></span></div>
      <small style="margin-top:12px">Railcard discount already applied. Fares include a seat.</small>
    </div>`,
    seat: () => `<div class="u">
      <div class="ar-top"><span class="ar-logo"><i></i>Atlas Rail</span><span class="u-m">08:39 to 11:20, Alfa Pendular</span></div>
      <div class="u-t" style="font-size:30px;margin-bottom:18px">Choose a seat</div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:start">
        <div class="ar-coach">${Array.from({ length: 48 }, (_, i) => { const r = Math.floor(i / 12); const c = i % 12; const cls = r === 2 && c < 12 ? 'gap' : (i === 4 ? 's' : ([1, 7, 9, 14, 20, 37, 40, 45].includes(i) ? 'x' : '')); return `<i class="${cls}"></i>`; }).join('')}</div>
        <div class="u-card" style="background:#fff;box-shadow:inset 0 0 0 1px var(--ul)"><small>Your seat</small><div class="u-t" style="font-size:26px;margin:2px 0 6px">Coach 4, seat 42A</div><small>Window, facing forward, quiet zone</small>
          <div class="u-hr" style="margin:14px 0"></div><div class="u-row u-sp"><span>Total</span><b style="font-size:18px">€19.40</b></div></div>
      </div>
      <div class="u-btn" style="position:absolute;right:32px;top:478px;width:220px">Continue to pay</div>
    </div>`,
    ticket: () => `<div class="u">
      <div class="ar-top"><span class="ar-logo"><i></i>Atlas Rail</span><span class="u-m">Booking AR-58213</span></div>
      <div class="u-row" style="gap:14px;margin-bottom:20px"><span style="width:56px">${check}</span><div><div class="u-t" style="font-size:30px">You are booked</div><small>Your ticket is here, in the app and in your email.</small></div></div>
      <div class="ar-ticket"><div><small>Friday 18 December</small><div class="u-t" style="font-size:34px;margin:4px 0 12px">Porto 08:39 &nbsp;to&nbsp; Lisboa 11:20</div>
        <div style="display:grid;grid-template-columns:repeat(3,auto);gap:28px;justify-content:start"><div><small>Coach</small><b>4</b></div><div><small>Seat</small><b>42A</b></div><div><small>Fare</small><b>€19.40</b></div></div>
        <small style="margin-top:16px">Add a bike space or a meal from this page until departure.</small></div>
        <div class="ar-qr">${Array.from({ length: 144 }, (_, i) => `<i class="${(i * 7 + (i % 5) * 3) % 4 === 0 || (i % 13) % 3 === 1 ? '' : 'o'}"></i>`).join('')}</div></div>
    </div>`,
  },
  tidepool: {
    ring: () => `<div class="u"><small style="margin-bottom:8px">Last sleep</small>
      <div class="tp-ring"><svg viewBox="0 0 128 128"><circle cx="64" cy="64" r="56" stroke="#2A2F26" stroke-width="12" fill="none"/><circle cx="64" cy="64" r="56" stroke="#B9E28C" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="352" stroke-dashoffset="77"/><circle cx="64" cy="64" r="40" stroke="#2A2F26" stroke-width="8" fill="none"/><circle cx="64" cy="64" r="40" stroke="#7FC7D9" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="251" stroke-dashoffset="90"/></svg><div class="lbl">7h 42<small class="u-m">slept</small></div></div>
      <span class="tp-pill">Tonight</span></div>`,
    shift: () => `<div class="u" style="text-align:left"><small>Tonight</small><div class="u-t" style="font-size:22px;margin:2px 0 4px">Night shift</div><small>21:00 to 07:00</small>
      <div class="tp-bar"><i style="left:0;width:38%;background:#3A4235"></i><i style="left:52%;width:40%;background:#7FC7D9"></i></div>
      <div class="u-row u-sp"><small>Work</small><small>Sleep 08:30</small></div>
      <div style="text-align:center;margin-top:16px"><span class="tp-pill">Plan wind-down</span></div></div>`,
    wind: () => `<div class="u"><div style="width:44px;height:44px;margin:0 auto 8px;border-radius:50%;box-shadow:inset -10px -6px 0 0 #B9E28C"></div>
      <div class="u-t" style="font-size:22px">Wind-down 07:30</div><small style="margin:6px 0 10px">Dim screens after your shift. No coffee after 03:00.</small>
      <span class="tp-pill" style="background:#2A2F26;color:#B9E28C">Nudge set</span></div>`,
  },
  groundwork: {
    overview: () => `<div class="gw"><div class="gw-side"><b><i></i>Groundwork</b><span class="on">Today</span><span>Fields</span><span>Water</span><span>Reports</span><span>Members</span></div>
      <div class="gw-main"><small>Thursday, 10 December</small><div class="u-t" style="font-size:32px;margin:4px 0 18px">3 fields need water today</div>
      <div class="gw-kpis"><div><small>Soil moisture, average</small><b>27%</b></div><div><small>Water saved this season</small><b>1.2M L</b></div><div><small>Yield forecast</small><b>9.4 t/ha</b></div></div>
      <div class="gw-field" style="box-shadow:inset 0 0 0 1.5px var(--ua)"><span class="rk">1</span><div><b>Field 14, north slope</b><small>Water 14 mm before Thursday</small></div><div class="gw-meter"><i style="width:22%"></i></div><small>19% moist</small></div>
      <div class="gw-field"><span class="rk">2</span><div><b>Field 9, river plot</b><small>Water 8 mm tomorrow</small></div><div class="gw-meter"><i style="width:34%"></i></div><small>24% moist</small></div>
      <div class="gw-field"><span class="rk">3</span><div><b>Field 22, terrace</b><small>Check sensor, last reading 2 days ago</small></div><div class="gw-meter"><i style="width:48%"></i></div><small>31% moist</small></div>
      </div></div>`,
    field: () => `<div class="gw"><div class="gw-side"><b><i></i>Groundwork</b><span>Today</span><span class="on">Fields</span><span>Water</span><span>Reports</span><span>Members</span></div>
      <div class="gw-main"><small>‹ Today</small><div class="u-t" style="font-size:32px;margin:4px 0 6px">Field 14, north slope</div>
      <p style="font-size:15px;margin-bottom:16px;max-width:470px">Water 14 mm before Thursday. Rain is unlikely until Sunday and the top 20 cm are drying fastest on this slope.</p>
      <div class="u-btn" style="position:absolute;right:30px;top:122px;width:180px;height:42px">Schedule irrigation</div>
      <div class="gw-chart"><div class="u-row u-sp" style="margin-bottom:8px"><b>Soil moisture, last 12 weeks</b><small>Target band shaded</small></div>
      <svg viewBox="0 0 600 180" preserveAspectRatio="none" fill="none"><rect x="0" y="60" width="600" height="50" fill="#7FC7D9" opacity=".12"/><path class="ln" d="M0 70 C50 64 80 80 130 76 S220 50 270 62 S350 96 400 104 S500 128 600 140" stroke="#F2B640" stroke-width="3"/><path d="M0 120 C80 116 160 108 240 110 S420 96 600 92" stroke="#7FC7D9" stroke-width="2" stroke-dasharray="5 6"/></svg></div>
      </div></div>`,
    water: () => `<div class="u-scrim"></div><div class="u-sheet" style="left:240px;right:70px;padding:18px 26px 24px"><div class="grab"></div>
      <div class="u-t" style="font-size:26px;margin-bottom:14px">Schedule irrigation, Field 14</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px"><div class="u-card"><small>Start</small><b>Wed 06:00</b></div><div class="u-card"><small>Amount</small><b>14 mm</b></div><div class="u-card"><small>Runs for</small><b>2 h 10 min</b></div></div>
      <div class="u-row" style="gap:10px"><div class="u-btn" style="flex:1">Confirm schedule</div><div class="u-btn ghost" style="width:120px">Cancel</div></div></div>`,
  },
  pareto: {
    day: () => `<div class="u"><div class="pt-head"><div><small>Clínica Pareto, Alvalade</small><div class="u-t" style="font-size:32px">Thursday 10 December</div></div><div class="u-row" style="gap:18px"><div><small>Waiting</small><b style="font-size:18px">2</b></div><div><small>Average wait</small><b style="font-size:18px">6 min</b></div></div></div>
      <div class="pt-row"><span class="tm">09:00</span><div><b>António Costa</b><small>Blood test</small></div><small>Dr. Vieira</small><span class="u-pill pt-grey">Seen</span></div>
      <div class="pt-row next"><span class="tm">09:30</span><div><b>Joana Silva</b><small>Follow-up, knee</small></div><small>Dr. Vieira</small><span class="u-pill pt-teal">Arrived</span></div>
      <div class="pt-row"><span class="tm">09:45</span><div><b>Miguel Reis</b><small>First visit</small></div><small>Dr. Lopes</small><span class="u-pill pt-amber">Check-in paused</span></div>
      <div class="pt-row"><span class="tm">10:00</span><div><b>Leonor Matias</b><small>Vaccination</small></div><small>Nurse Duarte</small><span class="u-pill pt-grey">Expected</span></div>
      <div class="pt-row"><span class="tm">10:15</span><div><b>Rui Fonseca</b><small>Prescription review</small></div><small>Dr. Lopes</small><span class="u-pill pt-grey">Expected</span></div></div>`,
    patient: () => `<div class="u"><small>‹ Today</small><div style="display:grid;grid-template-columns:1fr 280px;gap:30px;margin-top:10px">
      <div><div class="u-t" style="font-size:34px">Joana Silva</div><small style="margin:4px 0 16px">09:30 with Dr. Vieira, follow-up on the left knee</small>
        <div class="pt-check"><i></i>Identity confirmed</div><div class="pt-check"><i></i>Insurance: Médis, valid until 2027</div><div class="pt-check"><i></i>Phone number up to date</div>
        <div class="pt-check" style="color:var(--um)"><i style="background:var(--ul)"></i>No payment due today</div></div>
      <div class="u-card"><small>Last visit</small><b>12 November</b><div class="u-hr" style="margin:12px 0"></div><small>Notes for the desk</small><p style="font-size:14px">Prefers the ground-floor room. Bring the X-ray from November.</p></div></div>
      <div class="u-btn" style="position:absolute;left:472px;right:32px;top:446px">Check in Joana</div></div>`,
    checked: () => `<div class="u" style="display:grid;place-content:center;justify-items:center;text-align:center;gap:16px">${check}
      <div class="u-t" style="font-size:40px;max-width:520px">You are checked in, Joana.</div><p class="u-m" style="font-size:17px;max-width:420px">Dr. Vieira will call you in about 6 minutes. Take a seat by the window; we will call your name.</p></div>`,
  },
  fieldnote: {
    list: () => `${sb()}<div class="u"><div class="u-t" style="font-size:30px;margin-bottom:4px">Interviews</div><small style="margin-bottom:14px">Checkout study, round 2</small>
      <div class="fn-card" style="margin-top:10px"><div class="u-row u-sp"><b>P7, Tiago</b><small>Yesterday</small></div><small>14 notes, 9 tagged</small></div>
      <div class="fn-card live"><div class="u-row u-sp"><b>P8, Marta</b><span class="fn-rec">Live</span></div><small>Started 14:02, 6 notes</small></div>
      <div class="fn-card"><div class="u-row u-sp"><b>P6, Inês</b><small>Monday</small></div><small>21 notes, 21 tagged</small></div>
      <div class="fn-card"><div class="u-row u-sp"><b>P5, Rui</b><small>Monday</small></div><small>17 notes, 15 tagged</small></div>
      <div class="fn-card"><div class="u-row u-sp"><b>P4, Carla</b><small>Last week</small></div><small>12 notes, 12 tagged</small></div></div>${tabs(0)}`,
    tag: () => `${sb()}<div class="u fn-text"><div class="u-row u-sp" style="margin-bottom:12px"><b>P8, Marta</b><span class="fn-rec">14:21</span></div>
      <p>Stopped at the delivery step. "I don't know if <mark>the price includes shipping</mark>, so I'd open another tab to check."</p>
      <p>Said she would <mark>trust it more</mark> with the total visible earlier.</p><p style="color:var(--um)">Next: ask about saved cards|</p></div>
      <div class="fn-sugg"><span>#pricing</span><span class="on">#trust</span><span>#checkout</span></div>
      <div class="fn-kb"><div>${'<i></i>'.repeat(10)}</div><div>${'<i></i>'.repeat(9)}</div><div>${'<i></i>'.repeat(7)}</div><div><i></i><i class="w"></i><i></i></div></div>`,
    board: () => `${sb()}<div class="u"><div class="u-t" style="font-size:26px;margin-bottom:12px">Board</div>
      <div class="fn-board"><div class="fn-col"><b class="h5">#trust <small>11</small></b><div class="fn-note">Total visible earlier</div><div class="fn-note">Wants to see the returns policy</div><div class="fn-note">Doesn't recognise card logo</div></div>
      <div class="fn-col"><b class="h5">#pricing <small>8</small></b><div class="fn-note b">Shipping unclear</div><div class="fn-note b">VAT surprise at the end</div></div>
      <div class="fn-col"><b class="h5">#checkout <small>6</small></b><div class="fn-note c">Saved card hidden</div><div class="fn-note c">Coupon field distracts</div></div>
      <div class="fn-col"><b class="h5">#delivery <small>4</small></b><div class="fn-note">Pick-up points hard to compare</div></div></div></div>${tabs(2)}`,
  },
  cais: {
    home: () => `${sb()}<div class="u"><small>Olá, Rita</small><div class="u-t" style="font-size:28px;margin:2px 0 16px">What do you need today?</div>
      <div class="u-card" style="margin-bottom:14px"><div class="u-row u-sp"><b>Bulky waste pickup</b><span class="u-pill u-ok">Tomorrow</span></div><small>Rua da Praia 12, between 8:00 and 12:00</small></div>
      <div class="cs-tiles"><div class="cs-tile main"><i></i>Report an issue</div><div class="cs-tile"><i></i>Bulky waste</div><div class="cs-tile"><i></i>Parking permit</div><div class="cs-tile"><i></i>Water and bills</div><div class="cs-tile"><i></i>Events</div><div class="cs-tile"><i></i>Ask the city</div></div></div>${tabs(0)}`,
    report: () => `${sb()}<div class="u"><div style="color:var(--ua);font-weight:600;margin-bottom:10px">‹ Back</div><div class="u-t" style="font-size:26px;margin-bottom:12px">Report an issue</div>
      <div class="cs-photo"></div><div class="cs-map" style="margin-top:10px"><svg viewBox="0 0 264 92" style="position:absolute;inset:0;width:100%;height:100%" fill="none"><path d="M0 60 H264 M90 0 V92 M180 0 L200 92" stroke="#fff" stroke-width="9"/><circle cx="132" cy="48" r="9" fill="#0B5FA5" stroke="#fff" stroke-width="3"/></svg></div>
      <div class="u-card" style="margin-top:10px;font-size:14px">Streetlight out on Rua da Praia, in front of number 12.</div>
      <div class="u-btn" style="position:absolute;left:16px;right:16px;top:508px">Send report</div></div>`,
    track: () => `${sb()}<div class="u"><small>Report C-20418</small><div class="u-t" style="font-size:26px;margin:2px 0 20px">Streetlight, Rua da Praia</div>
      <div class="cs-step done"><i></i><div><b>Received</b><small>Today, 21:04</small></div></div>
      <div class="cs-step done"><i></i><div><b>Sent to the lighting team</b><small>Today, 21:05</small></div></div>
      <div class="cs-step now"><i></i><div><b>Repair scheduled</b><small>Friday morning, crew 3</small></div></div>
      <div class="cs-step"><i></i><div><b>Fixed</b><small>We will tell you when it is done</small></div></div>
      <div class="u-card" style="margin-top:6px"><small>You will get a notification at each step. No need to call.</small></div></div>`,
  },
  orla: {
    map: () => `<div class="or-map"><svg viewBox="0 0 300 640" fill="none"><path d="M-10 210 C80 230 150 170 310 190 M-10 420 C90 400 200 460 310 430 M70 -10 C90 200 40 400 90 650 M230 -10 C210 220 260 420 200 650" stroke="#fff" stroke-width="16"/><path d="M-10 330 H310" stroke="#F6F1E3" stroke-width="24"/><path d="M0 560 C80 540 220 600 300 570 V640 H0Z" fill="#BFD8E6"/></svg>
      <span class="or-pin busy" style="left:72px;top:170px"><b>0</b></span><span class="or-pin sel" style="left:182px;top:262px"><b>2</b></span><span class="or-pin" style="left:120px;top:400px"><b>4</b></span><span class="or-pin" style="left:240px;top:470px"><b>1</b></span></div>
      ${sb()}<div class="or-search">Chargers near Alcântara</div>
      <div style="position:absolute;left:14px;top:108px;display:flex;gap:6px"><span class="u-pill" style="background:#fff;height:28px">150 kW+</span><span class="u-pill" style="background:#fff;height:28px">Free now</span></div>`,
    charger: () => `<div class="u-scrim" style="background:rgba(10,20,16,.25)"></div><div class="u-sheet" style="height:300px"><div class="grab"></div>
      <div class="u-row u-sp"><div class="u-t" style="font-size:24px">Orla Alcântara</div><span class="u-pill u-ok">2 of 4 free</span></div>
      <small style="margin:4px 0 14px">Confirmed 2 minutes ago by 3 drivers</small>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px"><div class="u-card" style="padding:10px"><small>Power</small><b>150 kW</b></div><div class="u-card" style="padding:10px"><small>Plug</small><b>CCS</b></div><div class="u-card" style="padding:10px"><small>Price</small><b>€0.39/kWh</b></div></div>
      <div class="u-btn or-hold">Hold to charge</div></div>`,
    charging: () => `${sb()}<div class="u" style="text-align:center"><small>Orla Alcântara, bay 3</small><div class="u-t" style="font-size:26px;margin:2px 0 18px">Charging</div>
      <div class="tp-ring" style="width:190px;height:190px"><svg viewBox="0 0 128 128" style="width:190px;height:190px"><circle cx="64" cy="64" r="54" stroke="#DCE4DE" stroke-width="10" fill="none"/><circle cx="64" cy="64" r="54" stroke="#1F5A4A" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="339" stroke-dashoffset="122"/></svg><div class="lbl" style="font-size:40px">64%<small class="u-m">38.2 kWh</small></div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px;text-align:left"><div class="u-card"><small>So far</small><b style="font-size:18px">€14.90</b></div><div class="u-card"><small>Full at</small><b style="font-size:18px">15:40</b></div></div>
      <div class="u-btn ghost" style="margin-top:14px">Stop charging</div></div>`,
  },
};

const isSheet = (pid, sid) => /<div class="u-scrim"/.test(S[pid][sid]().slice(0, 40));

export function beforeHTML(p) {
  const b = p.before;
  return `<div class="bf"><div class="bf-banner">New! Try our improved features. Click here to learn more.</div><div class="bf-tabs">${Array.from({ length: b.tabs }, (_, i) => `<span>${['Home', 'Accounts', 'Tools', 'Reports', 'Settings', 'More', 'Help'][i] || 'Tab'}</span>`).join('')}</div><b class="h6">${b.title}</b>${b.rows.map((r, i) => `<div class="bf-row"><span>${r}</span><span>${['›', '0.00', 'N/A', '—', 'Edit'][i % 5]}</span></div>`).join('')}<div class="bf-btns"><span>Back</span><span>Cancel</span><span>Save draft</span><span>Next ›</span></div></div>`;
}

function frame(device, inner, extra = '') {
  const d = DEV[device];
  const chrome = {
    phone: '<div class="dv-isl"></div>',
    browser: '<div class="dv-bar"><i></i><i></i><i></i><span></span></div>',
    watch: '<div class="dv-strap t"></div><div class="dv-strap b"></div><div class="dv-case"><div class="dv-crown"></div></div>',
    tablet: '',
  }[device];
  const pos = `left:${d.sx}px;top:${d.sy}px;width:${d.sw}px;height:${d.sh}px`;
  return `<div class="dv-fit" style="--aw:${d.w};--ah:${d.h}"><div class="dv dv-${device} ${extra}">${chrome}<div class="dv-screen">${inner}</div><div class="dv-layer dv-tap" style="${pos}"><span class="dv-ripple"></span><span class="dv-finger"></span></div><div class="dv-layer dv-spec" style="${pos}"></div></div></div>`;
}

// keep each device scaled to its container
const ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => {
  const fit = e.target; const dv = fit.firstElementChild; if (!dv) return;
  dv.style.setProperty('--k', (fit.clientWidth / +getComputedStyle(fit).getPropertyValue('--aw')).toFixed(4));
})) : null;
export function fitDevice(fit) {
  if (ro) ro.observe(fit);
  else fit.firstElementChild.style.setProperty('--k', fit.clientWidth / DEV.phone.w);
}

// static single screen (gallery, before/after)
export function renderStatic(p, screenId, { before = false } = {}) {
  const inner = before ? beforeHTML(p) : (() => {
    const sheet = isSheet(p.id, screenId);
    const under = sheet ? `<div class="scr is-shown is-static">${S[p.id][p.flow[p.flow.findIndex(f => f.screen === screenId) - 1].screen]()}</div>` : '';
    return `${under}<div class="scr is-shown is-static ${sheet ? 'is-sheetscr' : ''}">${S[p.id][screenId]()}</div>`;
  })();
  const wrap = document.createElement('div');
  wrap.innerHTML = frame(p.device, inner, `th-${p.id}`);
  const fit = wrap.firstElementChild;
  fitDevice(fit);
  return fit;
}

// ---------- player ----------
export class Proto {
  constructor(host, p, opts = {}) {
    this.p = p; this.o = { autoplay: false, specs: false, speed: 1, loop: true, ...opts };
    this.reduce = reduceMQ.matches;
    const screens = [...new Set(p.flow.map(f => f.screen))].map(id => `<div class="scr ${isSheet(p.id, id) ? 'is-sheetscr' : ''}" data-s="${id}">${S[p.id][id]()}</div>`).join('');
    host.insertAdjacentHTML('beforeend', frame(p.device, screens, `th-${p.id}`));
    this.fit = host.lastElementChild; fitDevice(this.fit);
    this.dv = this.fit.firstElementChild;
    this.scr = Object.fromEntries([...this.dv.querySelectorAll('.scr')].map(s => [s.dataset.s, s]));
    this.finger = this.dv.querySelector('.dv-finger'); this.ripple = this.dv.querySelector('.dv-ripple');
    this.specL = this.dv.querySelector('.dv-spec');
    this.d = DEV[p.device];
    this.i = 0; this.under = null; this.busy = false; this.playing = false; this.listeners = [];
    this.show(this.scr[p.flow[0].screen]);
    this.fpos = [this.d.sw / 2, this.d.sh * .82];
    this.inView = true; this.visible = !document.hidden;
    if (this.o.autoplay && !this.reduce) this.play();
    if (this.o.specs) setTimeout(() => this.drawSpecs(0), 300);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { this.inView = es[0].isIntersecting; this.sync(); }, { threshold: .15 }).observe(this.fit);
    }
    document.addEventListener('visibilitychange', () => { this.visible = !document.hidden; this.sync(); });
  }
  on(fn) { this.listeners.push(fn); }
  emit() { this.listeners.forEach(fn => fn(this.i, this.playing)); }
  get n() { return this.p.flow.length; }
  ms(v) { return this.reduce ? 0 : v / this.o.speed; }
  show(el) { el.classList.add('is-shown'); el.style.transform = ''; el.style.opacity = ''; }
  hide(el) { if (el) el.classList.remove('is-shown'); }
  anim(el, kf, dur, easing = 'cubic-bezier(.2,.8,.2,1)', delay = 0) {
    if (!el || !dur) return Promise.resolve();
    return el.animate(kf, { duration: dur, easing, delay, fill: 'both' }).finished.then(a => { a.commitStyles?.(); a.cancel(); }).catch(() => {});
  }
  sync() { // pause off-screen or in a hidden tab, resume if we were autoplaying
    const ok = this.inView && this.visible;
    if (!ok && this.playing) { this.suspended = true; this.stopTimer(); }
    else if (ok && this.suspended) { this.suspended = false; if (this.playing) this.schedule(); }
  }
  stopTimer() { clearTimeout(this.t); this.t = null; }
  play() { if (this.reduce && !this.o.force) return; this.playing = true; this.emit(); if (this.inView && this.visible) this.schedule(); }
  pause() { this.playing = false; this.stopTimer(); this.emit(); }
  toggle() { this.playing ? this.pause() : this.play(); }
  schedule() {
    this.stopTimer();
    const dwell = this.p.flow[this.i].dwell || 1700;
    this.t = setTimeout(async () => {
      const next = this.i + 1 < this.n ? this.i + 1 : (this.o.loop ? 0 : -1);
      if (next < 0) { this.pause(); return; }
      await this.go(next);
      if (this.playing && !this.suspended) this.schedule();
    }, this.ms(dwell) || dwell);
  }
  async moveFinger(x, y) {
    const f = this.finger;
    if (this.reduce) return;
    f.style.opacity = '1';
    await this.anim(f, [{ transform: `translate(${this.fpos[0]}px,${this.fpos[1]}px)`, opacity: .0 }, { transform: `translate(${(this.fpos[0] + x) / 2}px,${(this.fpos[1] + y) / 2 - 18}px)`, opacity: 1, offset: .5 }, { transform: `translate(${x}px,${y}px)`, opacity: 1 }], this.ms(560), 'cubic-bezier(.65,0,.35,1)');
    this.fpos = [x, y];
    f.style.transform = `translate(${x}px,${y}px)`;
    await this.anim(f, [{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${x}px,${y}px) scale(.78)` }, { transform: `translate(${x}px,${y}px) scale(1)` }], this.ms(240));
    this.ripple.style.left = x + 'px'; this.ripple.style.top = y + 'px';
    this.anim(this.ripple, [{ transform: 'scale(.6)', opacity: .9 }, { transform: 'scale(2.4)', opacity: 0 }], this.ms(520), 'cubic-bezier(.2,.8,.2,1)');
  }
  hideFinger() { if (!this.reduce) this.anim(this.finger, [{ opacity: 1 }, { opacity: 0 }], this.ms(200)).then(() => { this.finger.style.opacity = '0'; }); }
  clearSpecs() { [...this.specL.children].forEach(s => { s.classList.add('out'); setTimeout(() => s.remove(), 180); }); }
  drawSpecs(i) {
    if (!this.o.specs) return;
    const spec = this.p.flow[i].spec || [];
    spec.forEach(s => {
      const el = document.createElement('div');
      el.className = 'sp';
      el.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px`;
      const reach = this.d.sw - s.x - s.w + 34;
      el.innerHTML = `<span class="sp-box"></span><span class="sp-line" style="width:${reach}px"></span><span class="sp-tag" style="left:calc(100% + ${reach}px)">${s.label}</span>`;
      this.specL.appendChild(el);
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    });
  }
  async go(i, { manual = false } = {}) {
    if (this.busy || i === this.i) return;
    this.busy = true;
    const from = this.p.flow[this.i], to = this.p.flow[i];
    const A = this.scr[from.screen], B = this.scr[to.screen];
    const forward = i === this.i + 1;
    this.clearSpecs();
    if (forward && to.tap && !manual) await this.moveFinger(to.tap[0], to.tap[1]);
    const type = forward ? (to.t || 'fade') : (i < this.i && this.i - i === 1 && from.t === 'push' ? 'pop' : 'fade');
    this.i = i; this.emit();
    const sheetA = A.classList.contains('is-sheetscr');
    const E = 'cubic-bezier(.2,.8,.2,1)';
    if (type === 'sheet' && !sheetA) {
      this.show(B); this.under = A;
      await Promise.all([
        this.anim(B.querySelector('.u-scrim'), [{ opacity: 0 }, { opacity: 1 }], this.ms(300)),
        this.anim(B.querySelector('.u-sheet'), [{ transform: 'translateY(100%)' }, { transform: 'none' }], this.ms(520), 'cubic-bezier(.2,1,.3,1)'),
      ]);
    } else {
      const jobs = [];
      if (sheetA) { // dismiss the sheet and whatever sat under it
        jobs.push(this.anim(A.querySelector('.u-sheet'), [{ transform: 'none' }, { transform: 'translateY(100%)' }], this.ms(240), 'cubic-bezier(.4,0,1,1)'));
        jobs.push(this.anim(A.querySelector('.u-scrim'), [{ opacity: 1 }, { opacity: 0 }], this.ms(240)));
      }
      const out = sheetA ? this.under : A;
      if (B === out) { await Promise.all(jobs); this.hide(A); }
      else {
        this.show(B);
        if (B.classList.contains('is-sheetscr')) { // jumping straight onto a sheet: show its base screen too
          const base = this.scr[this.p.flow[i - 1].screen]; this.show(base); this.under = base;
          if (out !== base) this.hide(out);
        } else if (type === 'push') {
          jobs.push(this.anim(B, [{ transform: 'translateX(100%)' }, { transform: 'none' }], this.ms(460), E));
          jobs.push(this.anim(out, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-28%)', filter: 'brightness(.88)' }], this.ms(460), E));
        } else if (type === 'pop') {
          jobs.push(this.anim(B, [{ transform: 'translateX(-28%)' }, { transform: 'none' }], this.ms(400), E));
          jobs.push(this.anim(out, [{ transform: 'none' }, { transform: 'translateX(100%)' }], this.ms(400), E));
        } else {
          B.style.zIndex = 2;
          jobs.push(this.anim(B, [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], this.ms(360), E));
        }
        await Promise.all(jobs);
        B.style.zIndex = '';
        if (!B.classList.contains('is-sheetscr')) { this.hide(out); if (sheetA) this.hide(A); this.under = null; }
        if (out) { out.style.transform = ''; out.style.filter = ''; }
        // replay entry animations inside the incoming screen
        B.querySelectorAll('.u-check circle, .u-check path, .gw-chart .ln').forEach(el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
      }
    }
    if (forward && to.tap && !manual) this.hideFinger();
    if (i === 0) this.fpos = [this.d.sw / 2, this.d.sh * .82];
    setTimeout(() => this.drawSpecs(i), this.ms(120));
    this.busy = false;
  }
  reset() { this.pause(); if (this.i !== 0) this.go(0, { manual: true }); }
}
