(function () {
  document.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'admissionForm') return;
    e.preventDefault();
    const form = e.target;
    const status = form.querySelector('#formStatus');
    const fd = new FormData(form);
    if (!fd.get('Consent')) { if (status) status.textContent = 'Please confirm the contact consent before continuing.'; return; }
    const fields = [
      ['Student Name', fd.get('Student Name')], ['Father / Guardian', fd.get('Father Name')],
      ['Age', fd.get('Age')], ['Gender', fd.get('Gender')], ['Country', fd.get('Country')], ['City', fd.get('City')],
      ['WhatsApp Number', fd.get('Phone Number')], ['Email', fd.get('Email')], ['Course', fd.get('Course')],
      ['Current Quran Level', fd.get('Quran Level')], ['Preferred Teacher', fd.get('Preferred Tutor')],
      ['Teaching Language', fd.get('Teaching Language')], ['Preferred Class Days', fd.get('Preferred Days')],
      ['Classes Per Week', fd.get('Classes Per Week')], ['Preferred Class Time / Time Zone', fd.get('Preferred Time')], ['Message', fd.get('Message')]
    ];
    const message = [
      'Assalamu Alaikum! I want to enquire about admission at Haroon Ibn Rasheed Online Quran Academy.',
      '',
      ...fields.filter(function (item) { return item[1] !== null && String(item[1]).trim() !== ''; })
        .map(function (item) { return item[0] + ': ' + String(item[1]).trim(); })
    ].join('\n');
    const whatsappUrl = 'https://wa.me/923189842581?text=' + encodeURIComponent(message);
    if (status) status.textContent = 'Opening WhatsApp with your completed admission details...';
    window.admissionWhatsAppSent = true;
    window.clearTimeout(window.admissionPopupTimer);
    const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = whatsappUrl;
    if (status) status.textContent = 'WhatsApp opened. Please press Send to deliver your admission form.';
    form.reset();
    if (typeof closeAdmissionForm === 'function') window.setTimeout(closeAdmissionForm, 1200);
  });
})();