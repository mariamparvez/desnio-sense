'use strict';let toastTimer;
function toast(message){const el=document.querySelector('#toast');if(!el)return;el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),4500)}
function refreshBag(){const items=DS.getCart();document.querySelectorAll('.bag-count').forEach(el=>el.textContent=items.reduce((s,i)=>s+i.quantity,0))}
document.querySelectorAll('[data-search]').forEach(b=>b.addEventListener('click',()=>document.querySelector('#search-dialog')?.showModal()));
document.querySelectorAll('[data-cart]').forEach(b=>b.addEventListener('click',()=>location.href='cart.html'));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const menu=document.querySelector('.menu-button');if(menu){menu.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',expanded);menu.setAttribute('aria-label',expanded?'Close menu':'Open menu');document.querySelector('#main-nav').classList.toggle('open',expanded)});document.querySelector('#main-nav').addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');document.querySelector('#main-nav').classList.remove('open')})}
DS.ready.then(()=>{const customerLink=document.querySelector('a[aria-label="Customer login"]');if(customerLink&&DS.session()){customerLink.href='account.html';customerLink.setAttribute('aria-label','My account');document.querySelector('.mobile-account-link[href="login.html"]')?.setAttribute('href','account.html');}}).catch(()=>{});
const signup=document.querySelector('#signup');if(signup)signup.addEventListener('submit',async e=>{e.preventDefault();const status=document.querySelector('#signup-status'),button=signup.querySelector('button');button.disabled=true;try{await DS.ready;if(!DS.session()){status.innerHTML='Sign in to save your subscription. <a href="login.html?next=index.html">Sign in →</a>';return;}const mail=new FormData(signup).get('email');if(mail?.toLowerCase()!==DS.session().email.toLowerCase())throw new Error('Use the email address on your signed-in account.');await Backend.api('newsletter');status.textContent='Your subscription is saved. Thank you.';}catch(error){status.textContent=error.message;}finally{button.disabled=false;}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-quick-add]');if(!b)return;const p=PRODUCTS.find(p=>p.id===b.dataset.quickAdd);if(!p)return;if((p.baseId||p.id)==='case'){location.href='product.html?product='+encodeURIComponent(p.id);return;}if(!DS.addCart({product:p.id,name:p.title,quantity:1,price:p.price,variant:p.variants[0],colour:p.colours?.[0]||'Standard',image:productImage(p),custom:false}))return;toast(p.title+' added to your cart.');b.textContent='✓';setTimeout(()=>b.textContent='＋',1500)});
refreshBag();

// Keep the customer-facing widget off account, admin, and payment screens.
const faheenPages = new Set([
  '', 'index.html', 'products.html', 'product.html', 'customise.html',
  'about.html', 'careers.html', 'corporate-orders.html', 'contact.html', 'faq.html', 'help.html',
]);
const faheenUrl = 'https://mariamparvez.github.io/Faheen/widget.js';
if (faheenPages.has(location.pathname.split('/').pop()) && !document.querySelector('script[data-desnio-faheen], [data-faheen]')) {
  const config = {
    name: 'Faheen',
    business: 'Desnio Sense',
    color: '#27474e',
    greeting: 'Hi, I’m Faheen. How can I help? You can also reach Desnio Sense through the WhatsApp link.',
    info: [
      'Desnio Sense sells original streetwear, accessories, drinkware, and stationery. The shop includes T-shirts, hoodies, jerseys, caps, sweatshirts, phone cases, tote bags, bottles, coffee cups, plates, journals, notepads, and stickers.',
      'Visitors can browse Shop all or use Customise to create a personalised product. The site also has a Corporate & Bulk Orders page.',
      'The team can be reached at hello@desniosense.com, on WhatsApp at +91 88701 00469, or through the Help Centre. For order tracking, use Track orders on the storefront.',
    ].join('\n'),
    position: 'right',
    voice: false,
    actions: false,
  };
  const widget = document.createElement('script');
  widget.src = faheenUrl;
  widget.async = true;
  widget.dataset.desnioFaheen = '';
  widget.dataset.config = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(config))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  widget.addEventListener('load', () => {
    const root = document.querySelector('[data-faheen]')?.shadowRoot;
    if (!root) return;
    document.body.classList.add('has-faheen');
    const sizing = new CSSStyleSheet();
    sizing.replaceSync(`
      @media (max-width: 480px) {
        .right .panel {
          inset: auto 12px max(12px, env(safe-area-inset-bottom)) 12px;
          max-height: calc(100dvh - 24px - env(safe-area-inset-bottom));
          height: min(500px, calc(100dvh - 24px - env(safe-area-inset-bottom)));
          border-radius: 18px;
        }
      }
    `);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sizing];
  }, { once: true });
  document.head.append(widget);
}
