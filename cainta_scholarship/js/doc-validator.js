// ============================================================
// doc-validator.js — Document authenticity validation
// Uses Groq Vision API to check uploaded documents
// ============================================================

var DocValidator = {
  KEYWORDS: {
    grade_slip:          ['grade','gwa','units','subject','passed','midterm','final','transcript','weighted','average','school','student'],
    enrollment_receipt:  ['receipt','paid','payment','amount','tuition','fee','assessment','official','cashier','or number'],
    enrollment_form:     ['enrolled','enrollment','registration','admitted','student number','course','year','section','certificate','registration'],
  },

  /**
   * Validate a file using Groq Vision
   * @param {File} file - The uploaded file
   * @param {string} docType - 'grade_slip' | 'enrollment_receipt' | 'enrollment_form'
   * @param {string} statusElId - Element ID to show validation result
   */
  async validate(file, docType, statusElId) {
    const el = document.getElementById(statusElId);
    if (!el) return;

    // PDF — skip vision, mark for manual review
    if (file.type === 'application/pdf') {
      el.className = 'val-review-text';
      el.textContent = '⚠ PDF uploaded — officer will verify authenticity';
      return { status: 'manual_review', notes: 'PDF file — requires manual officer review' };
    }

    // Not an image
    if (!file.type.startsWith('image/')) {
      el.className = 'val-invalid-text';
      el.textContent = '❌ Invalid file type. Only JPG, PNG, WEBP, or PDF allowed.';
      return { status: 'invalid', notes: 'Unsupported file type: ' + file.type };
    }

    el.className = 'val-pending-text';
    el.textContent = '⏳ Validating document authenticity...';

    try {
      const base64 = await this._toBase64(file);
      const label  = docType.replace(/_/g, ' ');

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + GROQ_API_KEY },
        body: JSON.stringify({
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          messages: [{
            role: 'system',
            content: `You are a document validator for a Philippine municipal scholarship program. Analyze the uploaded image strictly. Check: (1) Is this a genuine Philippine academic/school document? (2) Does it match the expected document type: "${label}"? (3) Does it show real school/institutional markings, student name, dates? (4) Signs of tampering, digital editing, or being a screenshot of a template? Reply ONLY with valid JSON, no markdown, no explanation: {"genuine":true/false,"confidence":0-100,"doc_type_match":true/false,"reason":"one sentence","red_flags":["list any issues"]}`
          }, {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: `data:${file.type};base64,${base64}` } },
              { type: 'text', text: `Is this a genuine ${label} from a Philippine school? Is it authentic and unaltered?` }
            ]
          }],
          max_tokens: 256,
          temperature: 0.1
        })
      });

      const data = await res.json();
      const rawText = data.choices?.[0]?.message?.content || '{}';
      const match = rawText.match(/\{[\s\S]*?\}/);
      const result = match ? JSON.parse(match[0]) : {};

      const conf = result.confidence ?? 50;
      const genuine = result.genuine ?? true;
      const typeMatch = result.doc_type_match ?? true;
      const flags = result.red_flags || [];

      let status, icon, cls, note;

      if (!typeMatch) {
        status = 'invalid';
        icon   = '❌';
        cls    = 'val-invalid-text';
        note   = `Wrong document type detected. Expected: ${label}. ${result.reason || ''}`;
      } else if (!genuine || conf < 35) {
        status = 'invalid';
        icon   = '❌';
        cls    = 'val-invalid-text';
        note   = `Possibly inauthentic (${conf}% confidence). ${result.reason || ''} ${flags.join(', ')}`;
      } else if (conf < 60 || flags.length > 0) {
        status = 'manual_review';
        icon   = '⚠';
        cls    = 'val-review-text';
        note   = `Needs manual review (${conf}% confidence). ${result.reason || ''} ${flags.join(', ')}`;
      } else {
        status = 'valid';
        icon   = '✅';
        cls    = 'val-valid-text';
        note   = `Document appears genuine (${conf}% confidence). ${result.reason || ''}`;
      }

      el.className = cls;
      el.textContent = `${icon} ${note}`;
      return { status, notes: note, confidence: conf };

    } catch (err) {
      el.className = 'val-review-text';
      el.textContent = '⚠ Validation unavailable — officer will verify manually.';
      return { status: 'manual_review', notes: 'Validation API error: ' + err.message };
    }
  },

  _toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  /**
   * Build upload box HTML for a doc type
   */
  buildUploadBox(docType, label, hint, required = true) {
    return `
      <div class="form-group" id="doc-group-${docType}">
        <label class="form-label">
          <i class="bi bi-file-earmark-arrow-up"></i> ${label}${required ? ' <span style="color:var(--danger)">*</span>' : ''}
        </label>
        <p class="text-sm text-muted mb-2">${hint}</p>
        <div class="upload-box" id="ubox-${docType}" onclick="document.getElementById('ufile-${docType}').click()">
          <i class="bi bi-cloud-upload upload-icon"></i>
          <div class="upload-label" id="uname-${docType}">Click to select file</div>
          <div class="upload-hint">JPG, PNG, WEBP, or PDF · Max 5 MB</div>
          <input type="file" id="ufile-${docType}" accept=".jpg,.jpeg,.png,.webp,.pdf"
            onchange="DocValidator.onFileChange(this, '${docType}')">
        </div>
        <div id="uval-${docType}" class="val-pending-text mt-1"></div>
      </div>`;
  },

  async onFileChange(input, docType) {
    const file = input.files[0];
    if (!file) return;

    const nameEl = document.getElementById('uname-' + docType);
    const boxEl  = document.getElementById('ubox-' + docType);

    // Size check
    if (file.size > 5 * 1024 * 1024) {
      nameEl.textContent = file.name;
      boxEl.className = 'upload-box invalid';
      document.getElementById('uval-' + docType).className = 'val-invalid-text';
      document.getElementById('uval-' + docType).textContent = '❌ File too large. Maximum size is 5 MB.';
      input.value = '';
      return;
    }

    nameEl.textContent = file.name;
    boxEl.className = 'upload-box'; // neutral while validating

    const result = await this.validate(file, docType, 'uval-' + docType);
    if (result?.status === 'invalid') {
      boxEl.className = 'upload-box invalid';
    } else if (result?.status === 'manual_review') {
      boxEl.className = 'upload-box review';
    } else {
      boxEl.className = 'upload-box valid';
    }
  },

  /**
   * Get validation result for a doc type (from display text)
   */
  getStatus(docType) {
    const el = document.getElementById('uval-' + docType);
    if (!el) return 'pending';
    if (el.classList.contains('val-valid-text'))   return 'valid';
    if (el.classList.contains('val-invalid-text')) return 'invalid';
    if (el.classList.contains('val-review-text'))  return 'manual_review';
    return 'pending';
  },

  getNotes(docType) {
    return document.getElementById('uval-' + docType)?.textContent || '';
  },

  getFile(docType) {
    return document.getElementById('ufile-' + docType)?.files?.[0] || null;
  }
};
