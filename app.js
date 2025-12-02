// 7 Hill Memorial Hall Booking App
(function () {
  const form = document.getElementById("booking-form");
  const customerNameInput = document.getElementById("customerName");
  const phone1Input = document.getElementById("phone1");
  const phone2Input = document.getElementById("phone2");
  const eventTypeInput = document.getElementById("eventType");
  const eventDateInput = document.getElementById("eventDate");
  const startTimeInput = document.getElementById("startTime");
  const endTimeInput = document.getElementById("endTime");
  const foodTypeInput = document.getElementById("foodType");
  // New charge inputs
  const hallChargeInput = document.getElementById("hallCharge");
  const hallCleaningChargeInput = document.getElementById("hallCleaningCharge");
  const stageDecorationChargeInput = document.getElementById("stageDecorationCharge");
  const lightingChargeInput = document.getElementById("lightingCharge");
  const tableCleaningChargeInput = document.getElementById("tableCleaningCharge");
  const ebChargeInput = document.getElementById("ebCharge");
  const vesselWashingChargeInput = document.getElementById("vesselWashingCharge");
  const totalChargesInput = document.getElementById("totalCharges");
  const notesInput = document.getElementById("notes");
  const btnClear = document.getElementById("btn-clear");
  const btnSubmit = document.getElementById("btn-submit");
  const bookingsBody = document.getElementById("bookings-body");
  const bookingDetails = document.getElementById("booking-details");
  const detailsContent = document.getElementById("details-content");

  // filter elements
  const filterNameInput = document.getElementById('filterName');
  const filterFoodSelect = document.getElementById('filterFood');
  const filterPaidSelect = document.getElementById('filterPaid');
  const filterDateInput = document.getElementById('filterDate');
  const btnClearFilters = document.getElementById('btn-clear-filters');

  let editingId = null;

  // Calendar elements
  const calendarBody = document.getElementById("calendar-body");
  const calendarMonthYear = document.getElementById("calendar-month-year");
  const prevMonthBtn = document.getElementById("prev-month");
  const nextMonthBtn = document.getElementById("next-month");
  const bookedDatesList = document.getElementById("booked-dates-list");
  const availableDatesList = document.getElementById("available-dates-list");

  let currentMonth = new Date().getMonth();
  let currentYear = new Date().getFullYear();

  function loadBookings() {
    try {
      const raw = localStorage.getItem("hallBookings");
      const arr = raw ? JSON.parse(raw) : [];
      // normalize old booking formats to new charge objects
      return (arr || []).map(b => {
        const copy = Object.assign({}, b);
        const keys = ['hall','hallCleaning','stageDecoration','lighting','tableCleaning','eb','vesselWashing'];
        copy.charges = copy.charges || {};
        keys.forEach(k => {
          const val = copy.charges[k];
          if (val && typeof val === 'object' && ('amount' in val || 'paid' in val)) {
            // already normalized
            copy.charges[k] = {
              amount: val.amount ?? (val.value ?? null),
              paid: !!val.paid,
              paidOn: val.paidOn || null
            };
          } else {
            // old format (number or null)
            copy.charges[k] = {
              amount: (val !== undefined && val !== null) ? Number(val) : null,
              paid: false,
              paidOn: null
            };
          }
        });
        // ensure totalCharges exists
        if (!copy.totalCharges) {
          const tot = keys.reduce((s, k) => s + (copy.charges[k].amount ? Number(copy.charges[k].amount) : 0), 0);
          copy.totalCharges = tot || null;
        }
        return copy;
      });
    } catch (e) {
      return [];
    }
  }

  function saveBookings() {
    localStorage.setItem("hallBookings", JSON.stringify(bookings));
  }

  let bookings = loadBookings();

  // EMAIL SETTINGS (EmailJS)
  const enableEmailCheckbox = document.getElementById('enable-email');
  const emailServiceIdInput = document.getElementById('email-service-id');
  const emailTemplateIdInput = document.getElementById('email-template-id');
  const emailUserIdInput = document.getElementById('email-user-id');
  const emailRecipientInput = document.getElementById('email-recipient');
  const saveEmailBtn = document.getElementById('save-email-settings');
  const testEmailBtn = document.getElementById('test-email');
  const emailSettingsMessage = document.getElementById('email-settings-message');
  const emailTemplateSample = document.getElementById('email-template-sample');
  const btnCopyTemplate = document.getElementById('btn-copy-template');

  function loadEmailSettings() {
    try {
      const raw = localStorage.getItem('emailSettings');
      return raw ? JSON.parse(raw) : { enabled: false };
    } catch (e) { return { enabled: false }; }
  }

  function saveEmailSettings(settings) {
    localStorage.setItem('emailSettings', JSON.stringify(settings));
  }

  const emailSettings = loadEmailSettings();
  if (emailSettings) {
    enableEmailCheckbox.checked = !!emailSettings.enabled;
    emailServiceIdInput.value = emailSettings.serviceId || '';
    emailTemplateIdInput.value = emailSettings.templateId || '';
    emailUserIdInput.value = emailSettings.userId || '';
    emailRecipientInput.value = emailSettings.recipient || '';
    if (emailSettings.userId && window.emailjs) {
      try { emailjs.init(emailSettings.userId); } catch (e) { /* ignore */ }
    }
  } else {
    // prefill provided EmailJS settings if none saved yet
    const preset = {
      enabled: true,
      serviceId: 'service_c4cbnfc',
      templateId: 'template_dxbxhbk',
      userId: 'gj0qabF1WQiiWKd4B',
      recipient: 'atmikasiv0206@gmail.com'
    };
    saveEmailSettings(preset);
    enableEmailCheckbox.checked = true;
    emailServiceIdInput.value = preset.serviceId;
    emailTemplateIdInput.value = preset.templateId;
    emailUserIdInput.value = preset.userId;
    emailRecipientInput.value = preset.recipient;
    try { if (window.emailjs) emailjs.init(preset.userId); } catch (e) { /* ignore */ }
    showEmailMessage('Email notifications enabled with provided settings');
  }

  // populate sample template text
  const sampleTemplateText = `Subject: Booking received: {{eventDate}} {{startTime}} - {{endTime}}

Hello,

You have a new booking at 7 Hill Memorial Hall:

Customer: {{customerName}}
Phone: {{phone1}} {{phone2}}
Date & Time: {{eventDate}} — {{startTime}} to {{endTime}}
Food Type: {{foodType}}

Charges:\n{{charges}}
Total: ₹{{totalCharges}}

Notes:\n{{notes}}

Regards,
7 Hill Memorial Hall

------

தமிழ்:

வணக்கம்,

உங்களுக்கு புதிய முன்பதிவு உள்ளது:

பெயர்: {{customerName}}
தொலைபேசி: {{phone1}} {{phone2}}
தேதி மற்றும் நேரம்: {{eventDate}} — {{startTime}} முதல் {{endTime}} வரை
உணவுப் வகை: {{foodType}}

செலவுகள்:\n{{charges}}
மொத்தம்: ₹{{totalCharges}}

குறிப்புகள்:\n{{notes}}

நன்றி,
7 HILL MEMORIAL HALL`;

  if (emailTemplateSample) emailTemplateSample.value = sampleTemplateText;

  if (btnCopyTemplate) btnCopyTemplate.addEventListener('click', async () => {
    try {
      const text = emailTemplateSample ? emailTemplateSample.value : sampleTemplateText;
      await navigator.clipboard.writeText(text);
      showEmailMessage('Template copied to clipboard');
    } catch (e) {
      showEmailMessage('Copy failed: ' + (e && e.message ? e.message : e), false);
    }
  });

  function showEmailMessage(msg, ok=true) {
    if (!emailSettingsMessage) return;
    emailSettingsMessage.style.display = 'block';
    emailSettingsMessage.style.background = ok ? 'linear-gradient(90deg,#f0fff4,#e8fff0)' : 'linear-gradient(90deg,#fff0f0,#ffecec)';
    emailSettingsMessage.style.border = ok ? '1px solid #b6f0c6' : '1px solid #ff6b6b';
    emailSettingsMessage.textContent = msg;
    clearTimeout(emailSettingsMessage._t);
    emailSettingsMessage._t = setTimeout(()=>{ emailSettingsMessage.style.display='none'; },5000);
  }

  saveEmailBtn.addEventListener('click', () => {
    const s = {
      enabled: !!enableEmailCheckbox.checked,
      serviceId: emailServiceIdInput.value.trim(),
      templateId: emailTemplateIdInput.value.trim(),
      userId: emailUserIdInput.value.trim(),
      recipient: emailRecipientInput.value.trim()
    };
    saveEmailSettings(s);
    if (s.userId && window.emailjs) {
      try { emailjs.init(s.userId); } catch (e) { /* ignore */ }
    }
    showEmailMessage('Email settings saved');
  });

  testEmailBtn.addEventListener('click', () => {
    const s = loadEmailSettings();
    if (!s || !s.enabled) { showEmailMessage('Enable notifications and save settings first', false); return; }
    if (!window.emailjs || !s.serviceId || !s.templateId) { showEmailMessage('Missing EmailJS configuration or SDK not loaded', false); return; }
    // send a simple test email
    const params = {
      to_email: s.recipient || '',
      subject: 'Test: Booking notifications setup',
      message: 'This is a test email from your Hall Booking app. If you got this, settings are correct.'
    };
    emailjs.send(s.serviceId, s.templateId, params)
      .then(() => showEmailMessage('Test email sent'), (err) => showEmailMessage('Test email failed: '+ (err && err.text ? err.text : err), false));
  });

  // send notification when a new booking is created
  function sendEmailNotification(booking) {
    const s = loadEmailSettings();
    if (!s || !s.enabled) return;
    if (!window.emailjs || !s.serviceId || !s.templateId) {
      showEmailMessage('EmailJS not configured properly', false);
      return;
    }
    // prepare template params
    const charges = booking.charges || {};
    let chargesText = '';
    ['hall','hallCleaning','stageDecoration','lighting','tableCleaning','eb','vesselWashing'].forEach(k => {
      if (charges[k] && charges[k].amount != null) {
        chargesText += `${k}: ${charges[k].amount} (${charges[k].paid? 'Paid':'Unpaid'})\n`;
      }
    });

    const params = {
      to_email: s.recipient || '',
      customerName: booking.customerName || '',
      phone1: booking.phone1 || '',
      phone2: booking.phone2 || '',
      eventDate: booking.eventDate || '',
      startTime: formatTime12(booking.startTime) || '',
      endTime: formatTime12(booking.endTime) || '',
      foodType: booking.foodType || '',
      totalCharges: booking.totalCharges != null ? booking.totalCharges : '',
      notes: booking.notes || '',
      charges: chargesText
    };

    emailjs.send(s.serviceId, s.templateId, params)
      .then(() => { showFormMessage('Email notification sent to ' + (s.recipient || ''), 'மின்னஞ்சல் அனுப்பப்பட்டது: ' + (s.recipient || '')); }, (err) => { showFormMessage('Email send failed: '+(err && err.text?err.text:err), 'மின்னஞ்சல் அனுப்புவதில் தோல்வி', 'error'); });
  }

  function renderTable() {
    bookingsBody.innerHTML = "";

    // apply filters
    const nameFilter = filterNameInput && filterNameInput.value.trim().toLowerCase();
    const foodFilter = filterFoodSelect && filterFoodSelect.value;
    const paidFilter = filterPaidSelect && filterPaidSelect.value;
    const dateFilter = filterDateInput && filterDateInput.value;

    const filtered = bookings.filter(b => {
      if (nameFilter) {
        if (!(b.customerName || '').toString().toLowerCase().includes(nameFilter)) return false;
      }
      if (foodFilter && foodFilter !== 'all') {
        if ((b.foodType || '').toString() !== foodFilter) return false;
      }
      if (dateFilter) {
        if (b.eventDate !== dateFilter) return false;
      }
      if (paidFilter && paidFilter !== 'all') {
        const allCharges = b.charges ? Object.values(b.charges) : [];
        const allPaid = allCharges.length > 0 && allCharges.every(c => !!c.paid);
        if (paidFilter === 'paid' && !allPaid) return false;
        if (paidFilter === 'unpaid' && allPaid) return false;
      }
      return true;
    });

    if (!filtered.length) {
      bookingsBody.innerHTML = `<tr><td colspan="7">No bookings match filters</td></tr>`;
      return;
    }

    const sorted = [...filtered].sort((a, b) => a.eventDate.localeCompare(b.eventDate));

    sorted.forEach((b) => {
      const tr = document.createElement("tr");
      tr.dataset.id = b.id;
      tr.dataset.date = b.eventDate;

      // compute overall paid state
      const allCharges = b.charges ? Object.values(b.charges) : [];
      const allPaid = allCharges.length > 0 && allCharges.every(c => !!c.paid);

      tr.innerHTML = `
        <td>
          <strong><span class="date-link link-click" data-id="${b.id}">${b.eventDate}</span></strong><br>
          <small>${formatTime12(b.startTime) || ""} - ${formatTime12(b.endTime) || ""}</small>
        </td>
        <td>
          <span class="name-link link-click" data-id="${b.id}">${b.customerName}</span>
          <div style="margin-top:6px;">
            <span class="badge badge-food ${b.foodType && b.foodType.toString().toUpperCase().includes('NON') ? 'nonveg':''}">${b.foodType || ''}</span>
            <span class="badge ${allPaid ? 'badge-paid':'badge-unpaid'}">${allPaid ? 'Paid':'Unpaid'}</span>
          </div>
        </td>
        <td>${b.phone1}</td>
        <td>${b.eventType}</td>
        <td>${b.foodType || ""}</td>
        <td>${b.notes || ""}</td>
        <td>
          <button class="btn-small btn-edit">Edit</button>
          <button class="btn-small btn-delete">Delete</button>
        </td>
      `;

      tr.querySelector(".btn-delete").addEventListener("click", () => {
        if (!confirm("Delete this booking?")) return;
        bookings = bookings.filter((x) => x.id !== b.id);
        saveBookings();
        renderTable();
        renderCalendar();
        updateDatesList();
      });

      const editBtn = tr.querySelector(".btn-edit");
      if (editBtn) {
        editBtn.addEventListener('click', () => {
          // enter edit mode
          editingId = b.id;
          customerNameInput.value = b.customerName || '';
          phone1Input.value = b.phone1 || '';
          phone2Input.value = b.phone2 || '';
          eventTypeInput.value = b.eventType || '';
          eventDateInput.value = b.eventDate || '';
          startTimeInput.value = b.startTime || '';
          endTimeInput.value = b.endTime || '';
          foodTypeInput.value = b.foodType || '';
          notesInput.value = b.notes || '';

          // charges (optional)
          if (b.charges) {
            hallChargeInput.value = b.charges.hall && b.charges.hall.amount != null ? b.charges.hall.amount : '';
            hallCleaningChargeInput.value = b.charges.hallCleaning && b.charges.hallCleaning.amount != null ? b.charges.hallCleaning.amount : '';
            stageDecorationChargeInput.value = b.charges.stageDecoration && b.charges.stageDecoration.amount != null ? b.charges.stageDecoration.amount : '';
            lightingChargeInput.value = b.charges.lighting && b.charges.lighting.amount != null ? b.charges.lighting.amount : '';
            tableCleaningChargeInput.value = b.charges.tableCleaning && b.charges.tableCleaning.amount != null ? b.charges.tableCleaning.amount : '';
            ebChargeInput.value = b.charges.eb && b.charges.eb.amount != null ? b.charges.eb.amount : '';
            vesselWashingChargeInput.value = b.charges.vesselWashing && b.charges.vesselWashing.amount != null ? b.charges.vesselWashing.amount : '';
          } else {
            hallChargeInput.value = '';
            hallCleaningChargeInput.value = '';
            stageDecorationChargeInput.value = '';
            lightingChargeInput.value = '';
            tableCleaningChargeInput.value = '';
            ebChargeInput.value = '';
            vesselWashingChargeInput.value = '';
          }

          totalChargesInput.value = b.totalCharges ?? '';
          btnSubmit.textContent = 'Update Booking';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // wire up details click handlers (date and name)
      const dateLink = tr.querySelector('.date-link');
      const nameLink = tr.querySelector('.name-link');
      if (dateLink) dateLink.addEventListener('click', () => showDetails(b.id));
      if (nameLink) nameLink.addEventListener('click', () => showDetails(b.id));

      bookingsBody.appendChild(tr);
    });
  }

  function showDetails(id) {
    const b = bookings.find(x => x.id === id);
    if (!b) return;

    // determine overall paid state
    const charges = b.charges || {};
    const paid = !!b.paid || (charges && Object.values(charges).length > 0 && Object.values(charges).every(c => !!c.paid));

    // build details HTML with editable fields (unless paid)

    detailsContent.innerHTML = `
      <div class="details-row"><div class="label">Booking:</div><div>${b.customerName} — ${b.eventDate}</div></div>
      <div class="details-row"><div class="label">Charges:</div>
        <div class="charges-list">
          <div class="charge-item ${charges.hall && charges.hall.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="hall">
            <div class="charge-tick">${charges.hall && charges.hall.paid ? '✓' : ''}</div>
            <div class="charge-label">Hall</div>
            <div><input type="number" id="d_hall" value="${charges.hall && charges.hall.amount != null ? charges.hall.amount : ''}" ${charges.hall && charges.hall.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_hall" class="btn-small ${charges.hall && charges.hall.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.hall && charges.hall.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.hallCleaning && charges.hallCleaning.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="hallCleaning">
            <div class="charge-tick">${charges.hallCleaning && charges.hallCleaning.paid ? '✓' : ''}</div>
            <div class="charge-label">Hall Cleaning</div>
            <div><input type="number" id="d_hallCleaning" value="${charges.hallCleaning && charges.hallCleaning.amount != null ? charges.hallCleaning.amount : ''}" ${charges.hallCleaning && charges.hallCleaning.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_hallCleaning" class="btn-small ${charges.hallCleaning && charges.hallCleaning.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.hallCleaning && charges.hallCleaning.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.stageDecoration && charges.stageDecoration.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="stageDecoration">
            <div class="charge-tick">${charges.stageDecoration && charges.stageDecoration.paid ? '✓' : ''}</div>
            <div class="charge-label">Stage Decoration</div>
            <div><input type="number" id="d_stageDecoration" value="${charges.stageDecoration && charges.stageDecoration.amount != null ? charges.stageDecoration.amount : ''}" ${charges.stageDecoration && charges.stageDecoration.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_stageDecoration" class="btn-small ${charges.stageDecoration && charges.stageDecoration.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.stageDecoration && charges.stageDecoration.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.lighting && charges.lighting.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="lighting">
            <div class="charge-tick">${charges.lighting && charges.lighting.paid ? '✓' : ''}</div>
            <div class="charge-label">Lighting</div>
            <div><input type="number" id="d_lighting" value="${charges.lighting && charges.lighting.amount != null ? charges.lighting.amount : ''}" ${charges.lighting && charges.lighting.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_lighting" class="btn-small ${charges.lighting && charges.lighting.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.lighting && charges.lighting.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.tableCleaning && charges.tableCleaning.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="tableCleaning">
            <div class="charge-tick">${charges.tableCleaning && charges.tableCleaning.paid ? '✓' : ''}</div>
            <div class="charge-label">Table Cleaning</div>
            <div><input type="number" id="d_tableCleaning" value="${charges.tableCleaning && charges.tableCleaning.amount != null ? charges.tableCleaning.amount : ''}" ${charges.tableCleaning && charges.tableCleaning.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_tableCleaning" class="btn-small ${charges.tableCleaning && charges.tableCleaning.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.tableCleaning && charges.tableCleaning.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.eb && charges.eb.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="eb">
            <div class="charge-tick">${charges.eb && charges.eb.paid ? '✓' : ''}</div>
            <div class="charge-label">EB</div>
            <div><input type="number" id="d_eb" value="${charges.eb && charges.eb.amount != null ? charges.eb.amount : ''}" ${charges.eb && charges.eb.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_eb" class="btn-small ${charges.eb && charges.eb.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.eb && charges.eb.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div class="charge-item ${charges.vesselWashing && charges.vesselWashing.paid ? 'charge-paid' : 'charge-unpaid'}" data-key="vesselWashing">
            <div class="charge-tick">${charges.vesselWashing && charges.vesselWashing.paid ? '✓' : ''}</div>
            <div class="charge-label">Vessel Washing</div>
            <div><input type="number" id="d_vesselWashing" value="${charges.vesselWashing && charges.vesselWashing.amount != null ? charges.vesselWashing.amount : ''}" ${charges.vesselWashing && charges.vesselWashing.paid ? 'disabled':''}></div>
            <div class="charge-actions"><button id="d_toggle_vesselWashing" class="btn-small ${charges.vesselWashing && charges.vesselWashing.paid ? 'paid-toggle paid-btn' : 'unpaid-toggle unpaid-btn'}">${charges.vesselWashing && charges.vesselWashing.paid ? 'Mark Unpaid' : 'Mark Paid'}</button></div>
          </div>
          <div style="margin-top:8px;">Total: <strong id="d_total">${formatRupees(b.totalCharges)}</strong></div>
        </div>
      </div>
      <div class="details-row"><div class="label">Paid:</div>
          <div class="paid-box ${paid ? 'paid' : 'unpaid'}">
            <button id="mark-paid" class="btn-small paid-btn ${paid? 'secondary':''}" ${paid? 'disabled':''}>Mark Paid</button>
            <button id="mark-unpaid" class="btn-small unpaid-btn" ${paid? '':'disabled'}>Mark Unpaid</button>
          </div>
        </div>
      <div class="details-row"><div class="label">Notes:</div>
        <div><textarea id="d_notes" style="width:100%;min-height:60px;">${b.notes || ''}</textarea></div>
      </div>
      <div style="margin-top:10px;">
        <button id="save-details" class="btn-small">Save Details</button>
        <button id="close-details" class="btn-small secondary">Close</button>
      </div>
    `;

    bookingDetails.style.display = 'block';

    function computeDetailsTotal() {
      const ids = ['d_hall','d_hallCleaning','d_stageDecoration','d_lighting','d_tableCleaning','d_eb','d_vesselWashing'];
      let t = 0;
      ids.forEach(i => {
        const el = document.getElementById(i);
        if (el && el.value) t += Number(el.value) || 0;
      });
      document.getElementById('d_total').textContent = formatRupees(t);
      return t;
    }

    // wire up inputs to update total and wire up per-charge toggle buttons
    ['d_hall','d_hallCleaning','d_stageDecoration','d_lighting','d_tableCleaning','d_eb','d_vesselWashing'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', computeDetailsTotal);
    });

    // per-charge toggle handlers
    const chargeKeys = ['hall','hallCleaning','stageDecoration','lighting','tableCleaning','eb','vesselWashing'];
    chargeKeys.forEach(key => {
      const btn = document.getElementById('d_toggle_' + key);
      if (!btn) return;
      btn.addEventListener('click', () => {
        // toggle paid state in memory and update UI
        const ch = b.charges && b.charges[key] ? b.charges[key] : { amount: null, paid: false, paidOn: null };
        ch.paid = !ch.paid;
        ch.paidOn = ch.paid ? new Date().toISOString() : null;
        b.charges = b.charges || {};
        b.charges[key] = ch;
        saveBookings();
        // update input disabled and container class and button text
        const input = document.getElementById('d_' + key);
        const container = input ? input.closest('.charge-item') : null;
        if (input) input.disabled = !!ch.paid;
        if (container) {
          if (ch.paid) {
            container.classList.remove('charge-unpaid'); container.classList.add('charge-paid');
          } else {
            container.classList.remove('charge-paid'); container.classList.add('charge-unpaid');
          }
          // update tick mark inside the container
            const tick = container.querySelector('.charge-tick');
            if (tick) {
              tick.textContent = ch.paid ? '✓' : '';
              if (ch.paid) {
                // add pop animation
                tick.classList.remove('tick-pop');
                // force reflow
                // eslint-disable-next-line no-unused-expressions
                tick.offsetWidth;
                tick.classList.add('tick-pop');
              }
            }
        }
        btn.textContent = ch.paid ? 'Mark Unpaid' : 'Mark Paid';
        // update button classes for visibility
        btn.classList.toggle('paid-toggle', !!ch.paid);
        btn.classList.toggle('paid-btn', !!ch.paid);
        btn.classList.toggle('unpaid-toggle', !ch.paid);
        btn.classList.toggle('unpaid-btn', !ch.paid);
        // update totals shown
        computeDetailsTotal();
        renderTable();
      });
    });

    const markPaidBtn = document.getElementById('mark-paid');
    const markUnpaidBtn = document.getElementById('mark-unpaid');
    const saveBtn = document.getElementById('save-details');
    const closeBtn = document.getElementById('close-details');

    markPaidBtn.addEventListener('click', () => {
      // mark all individual charges paid and disable inputs
      b.charges = b.charges || {};
      ['hall','hallCleaning','stageDecoration','lighting','tableCleaning','eb','vesselWashing'].forEach(k => {
        b.charges[k] = b.charges[k] || { amount: null, paid: false, paidOn: null };
        b.charges[k].paid = true;
        b.charges[k].paidOn = new Date().toISOString();
      });
      b.paid = true;
      b.paidOn = new Date().toISOString();
      saveBookings();
      showDetails(id); // re-render details to apply disabled state
      renderTable();
    });

    markUnpaidBtn.addEventListener('click', () => {
      b.charges = b.charges || {};
      ['hall','hallCleaning','stageDecoration','lighting','tableCleaning','eb','vesselWashing'].forEach(k => {
        b.charges[k] = b.charges[k] || { amount: null, paid: false, paidOn: null };
        b.charges[k].paid = false;
        b.charges[k].paidOn = null;
      });
      b.paid = false;
      delete b.paidOn;
      saveBookings();
      showDetails(id);
      renderTable();
    });

    saveBtn.addEventListener('click', () => {
      // read values and save back (preserve paid flags if present)
      const readCharge = (idKey, key) => {
        const el = document.getElementById(idKey);
        const existing = b.charges && b.charges[key] ? b.charges[key] : { amount: null, paid: false, paidOn: null };
        const amount = (el && el.value) ? Number(el.value) : null;
        return {
          amount: amount,
          paid: !!existing.paid,
          paidOn: existing.paidOn || null
        };
      };

      b.charges = {
        hall: readCharge('d_hall','hall'),
        hallCleaning: readCharge('d_hallCleaning','hallCleaning'),
        stageDecoration: readCharge('d_stageDecoration','stageDecoration'),
        lighting: readCharge('d_lighting','lighting'),
        tableCleaning: readCharge('d_tableCleaning','tableCleaning'),
        eb: readCharge('d_eb','eb'),
        vesselWashing: readCharge('d_vesselWashing','vesselWashing')
      };
      const total = computeDetailsTotal();
      b.totalCharges = total || null;
      b.notes = document.getElementById('d_notes').value.trim();
      saveBookings();
      renderTable();
      renderCalendar();
      updateDatesList();
      showFormMessage('Details saved successfully.', 'சேமிப்பு வெற்றிகரமாக நிறைவடைந்தது.');
    });

    closeBtn.addEventListener('click', () => {
      bookingDetails.style.display = 'none';
    });
  }

  // show inline bilingual form message
  function showFormMessage(en, ta, type = 'info') {
    const el = document.getElementById('form-message');
    if (!el) return;
    el.style.display = 'block';
    el.innerHTML = `<div><strong>${en}</strong></div><div style="margin-top:6px;color:#333;">${ta}</div>`;
    // color by type
    if (type === 'error') {
      el.style.background = 'linear-gradient(90deg,#fff0f0, #ffecec)';
      el.style.border = '1px solid #ff6b6b';
    } else {
      el.style.background = 'linear-gradient(90deg,#f0fff4,#e8fff0)';
      el.style.border = '1px solid #b6f0c6';
    }
    // auto-hide after 8s
    clearTimeout(el._hideTimeout);
    el._hideTimeout = setTimeout(() => { el.style.display = 'none'; }, 8000);
  }

  function parseCharge(el) {
    if (!el) return 0;
    const v = Number(el.value);
    return Number.isFinite(v) ? v : 0;
  }

  function computeTotalCharges() {
    const total = parseCharge(hallChargeInput)
      + parseCharge(hallCleaningChargeInput)
      + parseCharge(stageDecorationChargeInput)
      + parseCharge(lightingChargeInput)
      + parseCharge(tableCleaningChargeInput)
      + parseCharge(ebChargeInput)
      + parseCharge(vesselWashingChargeInput);
    totalChargesInput.value = total || "";
    return total;
  }

  function formatRupees(v) {
    if (v === undefined || v === null || v === "") return "";
    const n = Number(v) || 0;
    return n ? `₹${n.toLocaleString('en-IN')}` : "₹0";
  }

  // format time string ("HH:MM" or "HH:MM:SS") to 12-hour with AM/PM
  function formatTime12(t) {
    if (!t) return "";
    // accept HH:MM or HH:MM:SS
    const parts = t.split(':');
    if (parts.length < 2) return t;
    let hh = parseInt(parts[0], 10);
    const mm = parts[1];
    const ampm = hh >= 12 ? 'PM' : 'AM';
    hh = hh % 12;
    if (hh === 0) hh = 12;
    return `${String(hh).padStart(2, '0')}:${mm} ${ampm}`;
  }

  // Calendar functions
  function getBookedDates() {
    return bookings.map(b => b.eventDate);
  }

  function renderCalendar() {
    calendarBody.innerHTML = "";
    
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const prevLastDay = new Date(currentYear, currentMonth, 0);
    
    const firstDayIndex = firstDay.getDay();
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();

    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];
    
    calendarMonthYear.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const bookedDates = getBookedDates();
    const today = new Date().toISOString().split('T')[0];

    const tooltip = document.getElementById('calendar-tooltip');

    let row = document.createElement("tr");
    let cellCount = 0;

    // Previous month dates
    for (let i = firstDayIndex; i > 0; i--) {
      const td = document.createElement("td");
      td.classList.add("empty");
      td.textContent = prevLastDayDate - i + 1;
      row.appendChild(td);
      cellCount++;
    }

    // Current month dates
    for (let day = 1; day <= lastDayDate; day++) {
      if (cellCount === 7) {
        calendarBody.appendChild(row);
        row = document.createElement("tr");
        cellCount = 0;
      }

      const td = document.createElement("td");
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      td.textContent = day;
      
      if (bookedDates.includes(dateStr)) {
        td.classList.add("booked");
        td.dataset.date = dateStr;
        // helper to build tooltip html for this date
        const buildTooltipHtml = () => {
          const list = bookings.filter(x => x.eventDate === dateStr);
          if (!list || !list.length) return '';
          let html = `<div class="tt-title">${new Date(dateStr + 'T00:00:00').toLocaleDateString()}</div>`;
          list.forEach(it => {
            html += `<div class="tt-item"><span class="tt-time">${formatTime12(it.startTime)} - ${formatTime12(it.endTime)}</span><span class="tt-customer">${it.customerName} (${it.foodType || ''})</span></div>`;
          });
          return html;
        };
        // show tooltip on hover (desktop)
        td.addEventListener('mouseenter', (ev) => {
          const html = buildTooltipHtml();
          if (!html) return;
          if (tooltip) {
            tooltip.innerHTML = html;
            tooltip.style.display = 'block';
            const rect = td.getBoundingClientRect();
            const parentRect = calendarBody.closest('.calendar-container').getBoundingClientRect();
            const left = rect.left - parentRect.left + (rect.width/2) - 80; // center-ish
            tooltip.style.left = `${Math.max(8,left)}px`;
            tooltip.style.top = `${Math.max(8, rect.bottom - parentRect.top + 8)}px`;
          }
        });
        td.addEventListener('mouseleave', () => { if (tooltip) tooltip.style.display = 'none'; });
        // show tooltip on click/tap (mobile & desktop). Keep visible until user clicks outside.
        td.addEventListener('click', (ev) => {
          const html = buildTooltipHtml();
          if (!html) return;
          if (tooltip) {
            tooltip.innerHTML = html;
            tooltip.style.display = 'block';
            const rect = td.getBoundingClientRect();
            const parentRect = calendarBody.closest('.calendar-container').getBoundingClientRect();
            const left = rect.left - parentRect.left + (rect.width/2) - 80;
            tooltip.style.left = `${Math.max(8,left)}px`;
            tooltip.style.top = `${Math.max(8, rect.bottom - parentRect.top + 8)}px`;
          }
          // set the date input as well
          eventDateInput.value = dateStr;
          eventDateInput.focus();
          // prevent immediate calendar cell click default handling
          ev.stopPropagation();
        });
      } else if (dateStr >= today) {
        td.classList.add("available");
      }
      
      if (dateStr === today) {
        td.classList.add("today");
      }

      td.addEventListener("click", () => {
        if (td.classList.contains("available") || td.classList.contains("booked")) {
          eventDateInput.value = dateStr;
          eventDateInput.focus();
        }
      });

      row.appendChild(td);
      cellCount++;
    }

    // Next month dates
    const remainingCells = 42 - (firstDayIndex + lastDayDate);
    for (let day = 1; day <= remainingCells; day++) {
      if (cellCount === 7) {
        calendarBody.appendChild(row);
        row = document.createElement("tr");
        cellCount = 0;
      }

      const td = document.createElement("td");
      td.classList.add("empty");
      td.textContent = day;
      row.appendChild(td);
      cellCount++;
    }

    if (cellCount > 0) {
      calendarBody.appendChild(row);
    }
  }

  function updateDatesList() {
    const bookedDates = getBookedDates().sort();
    const today = new Date();
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const upcomingAvailable = [];
    let current = new Date(today);

    while (current <= nextMonth) {
      const dateStr = current.toISOString().split('T')[0];
      if (!bookedDates.includes(dateStr)) {
        upcomingAvailable.push(dateStr);
      }
      current.setDate(current.getDate() + 1);
    }

    // Render booked dates
    if (bookedDates.length === 0) {
      bookedDatesList.innerHTML = '<div class="empty-message">No bookings yet</div>';
    } else {
      bookedDatesList.innerHTML = bookedDates.map(date => {
        const dateObj = new Date(date + 'T00:00:00');
        const formatted = dateObj.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
        return `<div class="date-item booked">${formatted}</div>`;
      }).join('');
    }

    // Render available dates
    if (upcomingAvailable.length === 0) {
      availableDatesList.innerHTML = '<div class="empty-message">No available dates in next 30 days</div>';
    } else {
      availableDatesList.innerHTML = upcomingAvailable.map(date => {
        const dateObj = new Date(date + 'T00:00:00');
        const formatted = dateObj.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
        return `<div class="date-item available">${formatted}</div>`;
      }).join('');
    }
  }

  prevMonthBtn.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  // when user focuses or changes the eventDate input, show calendar and navigate to that month
  eventDateInput.addEventListener('focus', () => {
    if (!eventDateInput.value) return;
    const parts = eventDateInput.value.split('-');
    if (parts.length === 3) {
      currentYear = Number(parts[0]);
      currentMonth = Number(parts[1]) - 1;
      renderCalendar();
    }
    // scroll calendar into view
    const cal = document.querySelector('.calendar-container');
    if (cal) cal.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  eventDateInput.addEventListener('change', () => {
    if (!eventDateInput.value) return;
    const parts = eventDateInput.value.split('-');
    if (parts.length === 3) {
      currentYear = Number(parts[0]);
      currentMonth = Number(parts[1]) - 1;
      renderCalendar();
    }
  });

  // hide tooltip when clicking outside calendar
  document.addEventListener('click', (ev) => {
    const tooltip = document.getElementById('calendar-tooltip');
    const cal = document.querySelector('.calendar-container');
    if (!tooltip) return;
    if (!cal) return;
    const target = ev.target;
    if (tooltip.style.display === 'block') {
      if (!cal.contains(target) && target !== tooltip && !tooltip.contains(target)) {
        tooltip.style.display = 'none';
      }
    }
  });

  // wire up charge inputs to compute total dynamically
  [hallChargeInput, hallCleaningChargeInput, stageDecorationChargeInput, lightingChargeInput, tableCleaningChargeInput, ebChargeInput, vesselWashingChargeInput].forEach(el => {
    if (el) el.addEventListener('input', computeTotalCharges);
  });

  // wire up filter controls
  if (filterNameInput) filterNameInput.addEventListener('input', renderTable);
  if (filterFoodSelect) filterFoodSelect.addEventListener('change', renderTable);
  if (filterPaidSelect) filterPaidSelect.addEventListener('change', renderTable);
  if (filterDateInput) filterDateInput.addEventListener('change', () => { renderTable(); if (filterDateInput.value) { const parts = filterDateInput.value.split('-'); if (parts.length===3) { currentYear=Number(parts[0]); currentMonth=Number(parts[1])-1; renderCalendar(); } } });
  if (btnClearFilters) btnClearFilters.addEventListener('click', () => {
    if (filterNameInput) filterNameInput.value = '';
    if (filterFoodSelect) filterFoodSelect.value = 'all';
    if (filterPaidSelect) filterPaidSelect.value = 'all';
    if (filterDateInput) filterDateInput.value = '';
    renderTable();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
      customerName: customerNameInput.value.trim(),
      phone1: phone1Input.value.trim(),
      phone2: phone2Input.value.trim(),
      eventType: eventTypeInput.value.trim(),
      eventDate: eventDateInput.value,
      startTime: startTimeInput.value,
      endTime: endTimeInput.value,
      foodType: foodTypeInput.value,
      charges: {
        hall: { amount: hallChargeInput.value ? Number(hallChargeInput.value) : null, paid: false, paidOn: null },
        hallCleaning: { amount: hallCleaningChargeInput.value ? Number(hallCleaningChargeInput.value) : null, paid: false, paidOn: null },
        stageDecoration: { amount: stageDecorationChargeInput.value ? Number(stageDecorationChargeInput.value) : null, paid: false, paidOn: null },
        lighting: { amount: lightingChargeInput.value ? Number(lightingChargeInput.value) : null, paid: false, paidOn: null },
        tableCleaning: { amount: tableCleaningChargeInput.value ? Number(tableCleaningChargeInput.value) : null, paid: false, paidOn: null },
        eb: { amount: ebChargeInput.value ? Number(ebChargeInput.value) : null, paid: false, paidOn: null },
        vesselWashing: { amount: vesselWashingChargeInput.value ? Number(vesselWashingChargeInput.value) : null, paid: false, paidOn: null },
      },
      totalCharges: totalChargesInput.value ? Number(totalChargesInput.value) : null,
      notes: notesInput.value.trim(),
    };

    // Conflict check: overlapping times on same date when food types conflict
    function timeToMinutes(t) {
      if (!t) return null;
      const s = t.toString().trim();
      // match formats like "HH:MM", "H:MM AM", "HH:MMPM", etc.
      const m = s.match(/(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)?/i);
      if (m) {
        let hh = parseInt(m[1], 10);
        const mm = parseInt(m[2], 10);
        const suffix = (m[3] || '').toUpperCase();
        if (suffix === 'PM' && hh < 12) hh += 12;
        if (suffix === 'AM' && hh === 12) hh = 0;
        return hh * 60 + mm;
      }
      // fallback: try split and parse (assume 24-hour)
      const parts = s.split(":");
      if (parts.length < 2) return null;
      const h = parseInt(parts[0], 10);
      const mi = parseInt(parts[1], 10);
      if (!Number.isFinite(h) || !Number.isFinite(mi)) return null;
      return h * 60 + mi;
    }

    function intervalsOverlap(s1, e1, s2, e2) {
      if (s1 == null || e1 == null || s2 == null || e2 == null) return false;
      return s1 < e2 && s2 < e1;
    }

    const newStart = timeToMinutes(data.startTime);
    const newEnd = timeToMinutes(data.endTime);

    const conflict = bookings.some(b => {
      if (editingId && b.id === editingId) return false; // ignore booking being edited
      if (b.eventDate !== data.eventDate) return false;

      const existingStart = timeToMinutes(b.startTime);
      const existingEnd = timeToMinutes(b.endTime);

      // If intervals do not overlap, no conflict
      if (!intervalsOverlap(existingStart, existingEnd, newStart, newEnd)) return false;

      // If either booking is marked as 'VEG / NON-VEG' treat it as blocking (conflict)
      const bothType = (t) => (t || '').toString().trim().toUpperCase();
      const existingType = bothType(b.foodType);
      const newType = bothType(data.foodType);

      if (existingType === 'VEG / NON-VEG' || newType === 'VEG / NON-VEG') return true;

      // If both are exactly same (VEG vs VEG or NON-VEG vs NON-VEG) -> conflict
      if (existingType === newType) return true;

      // different types (one VEG, one NON-VEG) -> allowed even if overlapping
      return false;
    });

    if (conflict) {
      const en = `Booking conflict: The hall is already booked on ${data.eventDate} at ${formatTime12(data.startTime)} - ${formatTime12(data.endTime)} for ${data.foodType}. Please choose a different time on the same date or a different date.`;
      const ta = `பதிவு முரண்பாடு: ${data.eventDate} அன்று ${formatTime12(data.startTime)} - ${formatTime12(data.endTime)} நேரத்திற்கு ${data.foodType} உணவுடன் மண்டபம் ஏற்கப்பட்டு உள்ளது. அதே தேதியில் வேறு நேரம் அல்லது வேறு தேதியை தேர்வு செய்யவும்.`;
      showFormMessage(en, ta, 'error');
      return;
    }

    if (editingId) {
      // update existing booking
      const idx = bookings.findIndex(b => b.id === editingId);
      if (idx !== -1) {
        bookings[idx] = Object.assign({}, bookings[idx], data);
      }
      editingId = null;
      btnSubmit.textContent = 'Save Booking';
    } else {
      const booking = Object.assign({ id: Date.now() }, data);
      bookings.push(booking);
      // send email notification automatically for new booking
      try {
        sendEmailNotification(booking);
      } catch (e) {
        console.error('Email send failed', e);
      }
    }

    saveBookings();
    form.reset();
    totalChargesInput.value = "";
    renderTable();
    renderCalendar();
    updateDatesList();
  });

  btnClear.addEventListener("click", () => {
    form.reset();
    totalChargesInput.value = "";
    editingId = null;
    btnSubmit.textContent = 'Save Booking';
  });

  renderTable();
  renderCalendar();
  updateDatesList();
})();

