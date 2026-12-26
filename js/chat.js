
(function(){
  const cfg=window.SUPABASE_CONFIG||{};
  const ready=window.supabase && cfg.url && cfg.anonKey && !cfg.url.includes('YOUR-PROJECT');
  const fab=document.getElementById('academyChatFab'), panel=document.getElementById('academyChatPanel');
  if(!fab||!panel) return;

  // Keep exactly one floating WhatsApp launcher. Some portal pages already
  // render their own branded launcher, so do not add a second one there.
  const waSelectors = '.academy-whatsapp-fab,.teacher-whatsapp-fab,.student-floating-whatsapp,.floating-whatsapp,[data-whatsapp-fab]';
  const existingWa = Array.from(document.querySelectorAll(waSelectors));
  if (existingWa.length) {
    existingWa.slice(1).forEach(el => el.remove());
  } else {
    const fixedWaLink = Array.from(document.querySelectorAll('a[href*="wa.me/"]'))
      .find(el => getComputedStyle(el).position === 'fixed');
    if (!fixedWaLink) {
      const whatsapp = document.createElement('a');
      whatsapp.className = 'academy-whatsapp-fab';
      whatsapp.href = 'https://wa.me/923189842581';
      whatsapp.target = '_blank';
      whatsapp.rel = 'noopener noreferrer';
      whatsapp.setAttribute('aria-label', 'Chat with Haroon Ibn Rasheed Online Quran Academy on WhatsApp');
      whatsapp.title = 'WhatsApp us';
      // Single WhatsApp logo: one continuous brand mark, not layered duplicate icons.
      whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3.1A12.8 12.8 0 0 0 5 22.4L3.3 28.7l6.5-1.7A12.8 12.8 0 1 0 16 3.1Zm0 23.1c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.2-.4A10.4 10.4 0 1 1 16 26.2Zm5.6-7.7c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.1-.8 1-1 1.2-.3.2-.6.1-1.3-.5-2.5-1.5c-.9-.8-1.5-1.8-1.7-2.2s0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5s0-.4 0-.5-.7-1.7-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1.1 1.1-1.1 2.6 1.1 3 1.3 3.2 2.2 3.4 5.3 4.7c.7.3 1.3.5 1.8.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2.1-1.5s.3-1.3.2-1.5-.3-.2-.6-.4Z"/></svg>';
      document.body.appendChild(whatsapp);
    }
  }
  const client=ready?window.supabase.createClient(cfg.url,cfg.anonKey):null;
  let thread=localStorage.getItem('academy_chat_thread')||'';
  let token=localStorage.getItem('academy_chat_token')||'';
  const $=id=>document.getElementById(id);
  fab.addEventListener('click',()=>{panel.classList.toggle('open');panel.setAttribute('aria-hidden',String(!panel.classList.contains('open')));if(panel.classList.contains('open')) loadReplies();});
  window.closeAcademyChat=()=>{panel.classList.remove('open');panel.setAttribute('aria-hidden','true')};
  function status(t,err=false){$('chatStatus').textContent=t;$('chatStatus').style.color=err?'#b42318':'#0b7187'}
  function render(rows){$('academyChatMessages').innerHTML=(rows||[]).map(x=>`<div class="chat-bubble ${x.sender_type==='admin'?'admin':''}">${escapeHtml(x.body)}</div>`).join('')||'<div class="muted">Start a conversation with the academy.</div>'}
  function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  async function loadReplies(){
    if(!client||!thread||!token) return;
    const {data,error}=await client.rpc('get_public_messages',{p_thread_id:thread,p_token:token});
    if(!error) render(data);
  }
  $('academyChatForm').addEventListener('submit',async e=>{
    e.preventDefault();
    if(!client){status('Please configure Supabase first.',true);return}
    const payload={p_name:$('chatName').value.trim(),p_email:$('chatEmail').value.trim()||null,p_subject:$('chatSubject').value.trim()||'General Inquiry',p_message:$('chatBody').value.trim()};
    if(!payload.p_message)return;
    status('Sending...');
    let result;
    if(!thread||!token) result=await client.rpc('create_public_conversation',payload);
    else result=await client.rpc('add_public_message',{p_thread_id:thread,p_token:token,p_message:payload.p_message});
    if(result.error){status(result.error.message,true);return}
    if(result.data?.id){thread=result.data.id;token=result.data.token;localStorage.setItem('academy_chat_thread',thread);localStorage.setItem('academy_chat_token',token)}
    $('chatBody').value='';status('Message sent. You can return here to see the admin reply.');await loadReplies();
  });
})();
