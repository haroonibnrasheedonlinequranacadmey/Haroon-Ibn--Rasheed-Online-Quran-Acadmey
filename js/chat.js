
(function(){
  const cfg=window.SUPABASE_CONFIG||{};
  const ready=window.supabase && cfg.url && cfg.anonKey && !cfg.url.includes('YOUR-PROJECT');
  const fab=document.getElementById('academyChatFab'), panel=document.getElementById('academyChatPanel');
  if(!fab||!panel) return;

  // Official-style WhatsApp brand mark in a real inline SVG, not an emoji.
  if(!document.querySelector('.academy-whatsapp-fab')){
    const whatsapp=document.createElement('a');
    whatsapp.className='academy-whatsapp-fab';
    whatsapp.href='https://wa.me/923189842581';
    whatsapp.target='_blank';
    whatsapp.rel='noopener noreferrer';
    whatsapp.setAttribute('aria-label','Chat with Haroon Ibn Rasheed Online Quran Academy on WhatsApp');
    whatsapp.title='WhatsApp us';
    whatsapp.innerHTML='<svg viewBox="0 0 32 32" role="img" aria-hidden="true"><path d="M16.02 3.2A12.65 12.65 0 0 0 5.1 22.23L3.4 28.5l6.43-1.68A12.7 12.7 0 1 0 16.02 3.2Zm0 22.97c-2 0-3.96-.54-5.67-1.57l-.4-.24-3.82 1 1.02-3.72-.26-.42a10.26 10.26 0 1 1 9.13 4.95Zm5.63-7.68c-.31-.16-1.84-.91-2.12-1.01-.28-.1-.49-.16-.7.16-.21.31-.8 1.01-.98 1.22-.18.21-.36.23-.67.08-.31-.16-1.31-.48-2.49-1.53-.92-.82-1.54-1.84-1.72-2.15-.18-.31-.02-.48.14-.63.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.54-.08-.16-.7-1.69-.96-2.31-.25-.6-.5-.52-.7-.53h-.6c-.21 0-.54.08-.82.39-.28.31-1.08 1.06-1.08 2.59s1.11 3 1.26 3.21c.16.21 2.19 3.35 5.3 4.69.74.32 1.32.51 1.77.65.74.24 1.42.21 1.96.13.6-.09 1.84-.75 2.1-1.48.26-.73.26-1.35.18-1.48-.08-.13-.28-.21-.59-.36Z"/></svg>';
    document.body.appendChild(whatsapp);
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
