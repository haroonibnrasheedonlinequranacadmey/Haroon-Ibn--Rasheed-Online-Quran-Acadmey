// Supabase configuration — preconfigured for Haroon Ibn Rasheed Online Quran Academy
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
  document.querySelectorAll('.student-footer-container h3').forEach(el => { el.textContent = name; });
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
  const iconText = {facebook:'f',instagram:'◎',youtube:'▶',tiktok:'♪'};
  document.querySelectorAll('.student-footer-social, .tf-social').forEach(container => {
    container.replaceChildren();
    Object.entries(iconText).forEach(([key,label]) => {
      const href = String(socialLinks[key] || '').trim();
      if (!/^https:\/\//i.test(href)) return;
      const a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', key); a.title = key.charAt(0).toUpperCase()+key.slice(1);
      a.textContent = label; container.appendChild(a);
    });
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
