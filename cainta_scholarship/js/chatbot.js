// ============================================================
// chatbot.js — AI Chatbot Widget (Groq API)
// Include after config.js on any page
// ============================================================

(function() {

// Inject widget HTML
var widget = document.createElement('div');
widget.id = 'chatbot-container';
widget.innerHTML = `
  <div id="chat-btn" onclick="ChatBot.toggle()">
    <i class="bi bi-chat-dots-fill" style="color:#fff;font-size:22px"></i>
    <span id="chat-badge" style="position:absolute;top:-4px;right:-4px;background:#dc2626;color:#fff;border-radius:50%;width:18px;height:18px;font-size:10px;display:none;align-items:center;justify-content:center;font-weight:700">1</span>
  </div>
  <div id="chat-window">
    <div style="background:var(--navy);padding:13px 15px;display:flex;align-items:center;gap:9px;flex-shrink:0">
      <div style="width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:16px">🎓</div>
      <div style="flex:1">
        <div style="color:#fff;font-weight:700;font-size:13px;font-family:var(--font)">Scholarship Assistant</div>
        <div style="color:#b5d4f4;font-size:11px">Powered by AI · Always here</div>
      </div>
      <div onclick="ChatBot.toggle()" style="color:rgba(255,255,255,.7);cursor:pointer;font-size:18px;padding:2px 5px">&times;</div>
    </div>
    <div style="background:#f8f9fa;padding:7px 13px;border-bottom:1px solid var(--gray-200);display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
      <span style="font-size:11px;color:var(--gray-500)">Language:</span>
      <div style="display:flex;gap:5px">
        <button id="btn-lang-en" onclick="ChatBot.setLang('en')" style="background:var(--navy);color:#fff;border:none;border-radius:20px;padding:3px 11px;font-size:10px;cursor:pointer;font-weight:600">🇺🇸 EN</button>
        <button id="btn-lang-tl" onclick="ChatBot.setLang('tl')" style="background:#e9ecef;color:#555;border:none;border-radius:20px;padding:3px 11px;font-size:10px;cursor:pointer;font-weight:600">🇵🇭 FIL</button>
      </div>
    </div>
    <div class="chat-msgs" id="chat-messages"></div>
    <div style="padding:10px 13px;border-top:1px solid var(--gray-200);display:flex;gap:7px;flex-shrink:0">
      <input type="text" id="chat-input" placeholder="Type your question..."
        onkeypress="if(event.key==='Enter')ChatBot.send()"
        style="flex:1;border:1.5px solid var(--gray-200);border-radius:20px;padding:7px 13px;font-size:12.5px;outline:none;font-family:var(--font-body)">
      <button onclick="ChatBot.send()" style="background:var(--navy);color:#fff;border:none;border-radius:50%;width:34px;height:34px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <i class="bi bi-send-fill" style="font-size:13px"></i>
      </button>
    </div>
  </div>`;
document.body.appendChild(widget);

var isStaff = window.location.pathname.includes('/admin/') || window.location.pathname.includes('/officer/') || window.location.pathname.includes('/cashier/');
var staffRole = window.location.pathname.includes('/admin/') ? 'admin' : window.location.pathname.includes('/officer/') ? 'officer' : 'cashier';

var SYSTEM_PROMPTS = {
  en_student: `You are a helpful assistant for the Cainta Scholarship Program, Municipality of Cainta, Rizal, Philippines. Help students with: how to register and login, how to apply (fill form, upload grade slip/enrollment receipt/enrollment form), eligibility (Cainta residents from 7 barangays: San Andres, San Isidro, San Juan, San Roque, Santa Rosa, Santo Domingo, Santo Niño), allowance (₱2,500 standard, ₱5,000 special per semester), tracking application status (Pending, For Review, Approved, Rejected, Incomplete), re-submitting documents when incomplete, and renewal process. Be friendly, clear, and concise. Only answer scholarship-related questions.`,
  tl_student: `Ikaw ay isang matulunging katulong para sa Cainta Scholarship Program. Tulungan ang mga estudyante sa: pagpaparehistro, pag-login, pag-apply (form, grade slip, enrollment receipt, enrollment form), eligibility (mga residente ng Cainta mula sa 7 barangay), allowance (₱2,500 standard, ₱5,000 espesyal bawat semester), pagsubaybay ng status (Pending, For Review, Approved, Rejected, Incomplete), pag-resubmit ng documents kapag Incomplete, at renewal. Sagutin lamang ang mga katanungang may kaugnayan sa scholarship.`,
  en_admin: `You are a system assistant for the Cainta Scholarship Management System staff panel. Role: ${staffRole}. Help with: Scholars module (add/edit/archive/restore/delete scholars), Applications module (review applications, verify documents with OCR validation, update status, set incomplete with specific docs to resubmit, add remarks), Disbursements (add/release allowances, ₱2,500 standard / ₱5,000 special), Exam Scheduling (create schedules, assign applicants, record pass/fail results), Renewals (review scholar renewal applications), Reports (stats, by status, by barangay, disbursement report), Users (admin only: manage staff accounts), Accounts (deactivate/reactivate student accounts). Be concise and step-by-step.`,
  tl_admin: `Ikaw ay isang katulong sa sistema ng Cainta Scholarship para sa mga staff. Role: ${staffRole}. Tulungan sa: Scholars (add/edit/archive/restore/delete), Applications (review, verify documents, update status, mark incomplete with specific docs), Disbursements (add/release allowances), Exam Scheduling (create schedule, assign applicants, record results), Renewals (review), Reports, Users, Accounts. Maging malinaw at sunud-sunod ang sagot.`,
};

window.ChatBot = {
  lang: 'en',
  open: false,

  toggle() {
    const w = document.getElementById('chat-window');
    this.open = !this.open;
    w.style.display = this.open ? 'flex' : 'none';
    if (this.open) {
      document.getElementById('chat-badge').style.display = 'none';
      document.getElementById('chat-input').focus();
      if (!document.getElementById('chat-messages').children.length) this.addWelcome();
    }
  },

  setLang(lang) {
    this.lang = lang;
    document.getElementById('btn-lang-en').style.cssText = `background:${lang==='en'?'var(--navy)':'#e9ecef'};color:${lang==='en'?'#fff':'#555'};border:none;border-radius:20px;padding:3px 11px;font-size:10px;cursor:pointer;font-weight:600`;
    document.getElementById('btn-lang-tl').style.cssText = `background:${lang==='tl'?'var(--navy)':'#e9ecef'};color:${lang==='tl'?'#fff':'#555'};border:none;border-radius:20px;padding:3px 11px;font-size:10px;cursor:pointer;font-weight:600`;
    document.getElementById('chat-messages').innerHTML = '';
    this.addWelcome();
  },

  addWelcome() {
    const msgs = {
      en_student: '👋 Hi! I\'m the Cainta Scholarship Assistant. How can I help you today?',
      tl_student: '👋 Kumusta! Ako ang Katulong ng Cainta Scholarship. Paano kita matutulungan?',
      en_admin:   `👋 Hi ${staffRole.charAt(0).toUpperCase()+staffRole.slice(1)}! How can I help you with the system today?`,
      tl_admin:   `👋 Kumusta ${staffRole}! Paano kita matutulungan sa sistema?`,
    };
    const key = `${this.lang}_${isStaff?'admin':'student'}`;
    const quickEn = isStaff
      ? ['How to review applications?','How to release allowance?','How to add a disbursement?']
      : ['How to apply?','What are the requirements?','How to track my status?'];
    const quickTl = isStaff
      ? ['Paano mag-review ng applications?','Paano mag-release ng allowance?','Paano magdagdag ng disbursement?']
      : ['Paano mag-apply?','Ano ang mga requirements?','Paano i-track ang status?'];
    const quick = this.lang==='tl' ? quickTl : quickEn;
    const el = document.createElement('div');
    el.className = 'msg-bot';
    el.innerHTML = msgs[key] + `<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:5px">` +
      quick.map(q => `<button onclick="ChatBot.quickSend('${q}')" style="background:var(--navy-light);border:none;border-radius:14px;padding:3px 10px;font-size:10.5px;cursor:pointer;color:var(--navy);font-weight:600">${q}</button>`).join('') + `</div>`;
    document.getElementById('chat-messages').appendChild(el);
  },

  quickSend(q) { document.getElementById('chat-input').value = q; this.send(); },

  async send() {
    const inp = document.getElementById('chat-input');
    const msg = inp.value.trim();
    if (!msg) return;
    inp.value = '';
    const box = document.getElementById('chat-messages');

    const um = document.createElement('div'); um.className='msg-user'; um.textContent=msg; box.appendChild(um);

    const typing = document.createElement('div'); typing.className='msg-bot';
    typing.innerHTML='<span style="display:inline-flex;gap:4px"><span style="animation:bounce .6s infinite">●</span><span style="animation:bounce .6s infinite .2s">●</span><span style="animation:bounce .6s infinite .4s">●</span></span>';
    box.appendChild(typing); box.scrollTop=box.scrollHeight;

    const sysKey = `${this.lang}_${isStaff?'admin':'student'}`;
    const sysPrompt = SYSTEM_PROMPTS[sysKey];

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+GROQ_API_KEY},
        body:JSON.stringify({ model:'llama-3.1-8b-instant', messages:[{role:'system',content:sysPrompt},{role:'user',content:msg}], temperature:0.4, max_tokens:600 })
      });
      const data = await res.json();
      typing.innerHTML = (data.choices?.[0]?.message?.content || 'Sorry, I could not process that. Please try again.').replace(/\n/g,'<br>');
    } catch {
      typing.innerHTML = this.lang==='tl' ? 'May error sa koneksyon. Pakisubukang muli.' : 'Connection error. Please try again.';
    }
    box.scrollTop = box.scrollHeight;
  }
};

})();
