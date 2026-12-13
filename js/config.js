// Supabase configuration — preconfigured for Haroon Ibn Rasheed Online Quran Academy
window.HR_PRIMARY_ACADEMY_ID = '48cb4834-9759-4b7e-8ec0-746923dd201a';

window.SUPABASE_CONFIG = {
  url: 'https://olxytsmwqkrrnutsegtr.supabase.co',
  anonKey: 'sb_publishable_v6mVlP78c6ezbGT8cwREqQ_JBzL51xt'
};

/* Shared academy branding applicator. Safe defaults preserve the legacy academy UI. */
window.applyAcademyBranding = function (academy) {
  if (!academy || typeof academy !== 'object') return;
  const root = document.documentElement;
  const primary = /^#[0-9a-f]{6}$/i.test(String(academy.primary_color || '')) ? academy.primary_color : '#142b4a';
  const secondary = /^#[0-9a-f]{6}$/i.test(String(academy.secondary_color || '')) ? academy.secondary_color : '#c8a45d';
  root.style.setProperty('--primary', primary);
  root.style.setProperty('--secondary', secondary);
  root.style.setProperty('--academy-primary', primary);
  root.style.setProperty('--academy-secondary', secondary);
  const name = String(academy.name || academy.website_title || 'Academy').trim();
  const title = String(academy.website_title || name).trim();
  const subtitle = title.toLowerCase() === name.toLowerCase() ? 'Online Quran Academy' : title;
  document.querySelectorAll('[data-academy-brand-name], .teacher-brand-name').forEach(el => { el.textContent = name; });
  document.querySelectorAll('[data-academy-brand-title], .teacher-brand-sub').forEach(el => { el.textContent = subtitle; });
  document.querySelectorAll('.student-top-brand strong').forEach(el => { el.textContent = title; });
  document.querySelectorAll('.student-footer-grid > div:first-child h3, [data-academy-footer-name]').forEach(el => { el.textContent = name; });
  document.querySelectorAll('[data-academy-brand-description], .student-footer-container p').forEach(el => { if (academy.website_description) el.textContent = academy.website_description; });
  document.querySelectorAll('[data-academy-brand-footer]').forEach(el => { el.textContent = academy.footer_content || ''; });
  document.querySelectorAll('[data-academy-brand-description]').forEach(el => { el.textContent = academy.website_description || ''; });
  const logo = academy.logo_url;
  if (logo && /^https:\/\//i.test(String(logo))) {
    document.querySelectorAll('[data-academy-brand-logo]').forEach(el => { el.src = logo; el.hidden = false; el.alt = name + ' logo'; });
    document.querySelectorAll('.teacher-brand img, .student-top-brand img').forEach(el => { el.src = logo; el.alt = name + ' logo'; });
  }
  if (academy.favicon_url && /^https:\/\//i.test(String(academy.favicon_url))) {
    let icon = document.querySelector('link[rel~="icon"]');
    if (!icon) { icon = document.createElement('link'); icon.rel = 'icon'; document.head.appendChild(icon); }
    icon.href = academy.favicon_url;
  }
  if (academy.website_description) {
    let description = document.querySelector('meta[name="description"]');
    if (!description) { description = document.createElement('meta'); description.name = 'description'; document.head.appendChild(description); }
    description.content = String(academy.website_description).slice(0, 300);
  }
  document.querySelectorAll('[data-academy-whatsapp]').forEach(el => {
    const number = String(academy.whatsapp || '').replace(/[^+0-9]/g, '');
    if (number) el.href = 'https://wa.me/' + number.replace(/^\+/, '');
  });
  if (title) document.title = title + (document.title.includes(' | ') ? ' | ' + document.title.split(' | ').slice(1).join(' | ') : '');
  const socialLinks = academy.social_links && typeof academy.social_links === 'object' ? academy.social_links : {};
  const icons = {
    facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.6v3.1h2.7v8z"/></svg>',
    instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
    youtube:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.7 15.5v-7l6 3.5z"/></svg>',
    tiktok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.1 1.5 3.7 3.4 4.4v3.1a8.3 8.3 0 0 1-3.4-1.1v6.2a6.6 6.6 0 1 1-6.6-6.6c.4 0 .8 0 1.2.1v3.4a3.3 3.3 0 1 0 2.1 3.1V3z"/></svg>',
    whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 3.9A11.7 11.7 0 0 0 2 17.8L.5 23.5l5.8-1.5A11.7 11.7 0 0 0 20 3.9ZM12 21a9 9 0 0 1-4.6-1.3l-.3-.2-3.4.9.9-3.3-.2-.4A9 9 0 1 1 12 21Zm5-6.7c-.3-.1-1.6-.8-1.9-.9s-.5-.1-.7.2-.7.9-.9 1.1-.3.2-.6.1a7.3 7.3 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.1 3 .2.3 2 2.9a9.7 9.7 0 0 0 4.1 2.5c.5.2 1 .3 1.4.2.4-.1 1.6-.7 1.8-1.3s.2-1.1.2-1.2-.2-.2-.5-.3Z"/></svg>',
    message:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 4h18v13H8l-5 4z"/></svg>'
  };
  document.querySelectorAll('.student-footer-social, .tf-social').forEach(container => {
    container.replaceChildren();
    Object.entries(socialLinks).forEach(([key,hrefValue]) => {
      const href = String(hrefValue || '').trim();
      if (!icons[key] || !/^https:\/\//i.test(href)) return;
      const a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', key); a.title = key.charAt(0).toUpperCase()+key.slice(1);
      a.innerHTML = icons[key]; container.appendChild(a);
    });
    const phone = String(academy.whatsapp || '').replace(/\D/g,'');
    if (phone) {
      const wa = document.createElement('a'); wa.href = 'https://wa.me/'+phone; wa.target='_blank'; wa.rel='noopener noreferrer'; wa.setAttribute('aria-label','WhatsApp'); wa.title='WhatsApp'; wa.innerHTML=icons.whatsapp; container.appendChild(wa);
    }
    const msg = document.createElement('a');
    msg.href = location.pathname.includes('/teacher/') ? 'private-chat.html' : 'messages.html';
    msg.setAttribute('aria-label','Message academy admin'); msg.title='Message academy admin'; msg.innerHTML=icons.message; container.appendChild(msg);
    container.hidden = !container.children.length;
  });
  document.querySelectorAll('[data-academy-contact-phone]').forEach(el => { el.textContent = academy.phone || ''; });
  document.querySelectorAll('[data-academy-contact-email]').forEach(el => { el.textContent = academy.contact_email || ''; });
  document.querySelectorAll('[data-academy-contact-address]').forEach(el => { el.textContent = academy.address || ''; });
  document.querySelectorAll('.student-footer-copy').forEach(el => {
    el.textContent = academy.footer_content || ('© ' + new Date().getFullYear() + ' ' + name + '. All Rights Reserved.');
  });
};


/* HR_PERSISTENT_AUTH_PATCH
 * Supabase Auth sessions persist in browser/device storage and refresh automatically.
 * This wrapper applies the policy consistently to all existing pages without changing
 * their current database calls or public UI. The SDK stores tokens, never passwords.
 */
(function () {
  if (!window.supabase || typeof window.supabase.createClient !== 'function' || window.__hrPersistentAuthPatched) return;
  const originalCreateClient = window.supabase.createClient.bind(window.supabase);
  window.supabase.createClient = function (url, anonKey, options) {
    const supplied = options || {};
    const auth = Object.assign({
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }, supplied.auth || {});
    return originalCreateClient(url, anonKey, Object.assign({}, supplied, { auth }));
  };
  window.__hrPersistentAuthPatched = true;
})();
