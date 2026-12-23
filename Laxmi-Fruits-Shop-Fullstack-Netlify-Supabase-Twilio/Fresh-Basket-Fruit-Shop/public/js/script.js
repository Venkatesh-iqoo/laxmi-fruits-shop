// Laxmi Fruits Shop: product management, cart and WhatsApp ordering.
const WHATSAPP_NUMBER = "916304130391";
const DEFAULT_PRODUCTS = [
  {id:1,name:"Apples",description:"Sweet & crunchy",price:160,unit:"kg",category:"everyday",emoji:"🍎"},
  {id:2,name:"Bananas",description:"Naturally sweet",price:60,unit:"dozen",category:"everyday",emoji:"🍌"},
  {id:3,name:"Mangoes",description:"Seasonal sweet mangoes",price:120,unit:"kg",category:"seasonal",emoji:"🥭"},
  {id:4,name:"Oranges",description:"Citrusy & refreshing",price:90,unit:"kg",category:"everyday",emoji:"🍊"},
  {id:5,name:"Grapes",description:"Fresh and juicy grapes",price:100,unit:"kg",category:"everyday",emoji:"🍇"},
  {id:6,name:"Watermelon",description:"Cool and refreshing",price:35,unit:"kg",category:"seasonal",emoji:"🍉"},
  {id:7,name:"Pineapple",description:"Sweet tropical fruit",price:70,unit:"kg",category:"seasonal",emoji:"🍍"},
  {id:8,name:"Strawberries",description:"Fresh and flavourful",price:180,unit:"kg",category:"seasonal",emoji:"🍓"},
  {id:9,name:"Coconut",description:"Fresh & nourishing",price:50,unit:"kg",category:"everyday",emoji:"🥥"},
  {id:10,name:"Pomegranate",description:"Juicy ruby seeds",price:180,unit:"kg",category:"seasonal",emoji:"❤️"},
  {id:11,name:"Green Grapes",description:"Crisp & sweet",price:120,unit:"kg",category:"everyday",emoji:"🍇"},
  {id:12,name:"Black Grapes",description:"Rich & naturally sweet",price:140,unit:"kg",category:"seasonal",emoji:"🍇"}
];
const STORE_KEY="laxmiFruitProducts";
function getProducts(){try{const saved=localStorage.getItem(STORE_KEY);if(!saved)return DEFAULT_PRODUCTS;const items=JSON.parse(saved);if(localStorage.getItem('laxmiFruitListRestored')!=='yes'){const names=new Set(items.map(p=>p.name.toLowerCase()));DEFAULT_PRODUCTS.forEach(p=>{if(!names.has(p.name.toLowerCase()))items.push({...p});});localStorage.setItem(STORE_KEY,JSON.stringify(items));localStorage.setItem('laxmiFruitListRestored','yes');}return items;}catch{return DEFAULT_PRODUCTS;}}
function saveProducts(items){localStorage.setItem(STORE_KEY,JSON.stringify(items));}
function formatRupees(amount){return "₹"+Number(amount).toLocaleString("en-IN",{maximumFractionDigits:2});}
let products=getProducts(), cart=[];
const grid=document.getElementById("productGrid"), cartCount=document.getElementById("cartCount"), cartItems=document.getElementById("cartItems"), cartTotal=document.getElementById("cartTotal");
function unitPriceLabel(unit){return unit==='kg'?'kg':unit==='100g'?'100 g':unit==='piece'?'piece':'dozen';}
function quantityOptions(unit){if(unit==='kg')return [{value:.25,label:'250 g'},{value:.5,label:'500 g'},{value:1,label:'1 kg'}];if(unit==='100g')return [{value:1,label:'100 g'},{value:2.5,label:'250 g'},{value:5,label:'500 g'}];if(unit==='piece')return [{value:1,label:'1 piece'},{value:2,label:'2 pieces'},{value:3,label:'3 pieces'}];return [{value:.5,label:'Half dozen'},{value:1,label:'1 dozen'},{value:2,label:'2 dozen'}];}
function renderProducts(){if(!grid)return;grid.innerHTML=products.map(p=>{const opts=quantityOptions(p.unit||'kg');return `<article class="product-card" data-category="${p.category}"><div class="product-image ${p.unit==='dozen'?'banana-bg':'fruit-bg'}">${p.image?`<img src="${p.image}" alt="${escapeHTML(p.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px">`:`<span>${p.emoji||'🍏'}</span>`}</div><div class="product-info"><div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description||'Fresh fruit')}</p></div><strong>${formatRupees(p.price)} <small>/ ${unitPriceLabel(p.unit||'kg')}</small></strong></div><label class="quantity-label">Choose quantity<select class="quantity-select">${opts.map((o,i)=>`<option value="${o.value}" ${i===opts.length-1?'selected':''}>${o.label}</option>`).join('')}</select></label><button class="add-button" data-add="${p.id}">Add to cart <span>+</span></button></article>`;}).join("");}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function updateCart(){if(!cartItems)return;const count=cart.reduce((s,i)=>s+i.quantity,0);if(cartCount)cartCount.textContent=count;if(!cart.length)cartItems.innerHTML='<p class="empty-cart">Your cart is empty. Add some fresh fruits above!</p>';else cartItems.innerHTML=cart.map((i,n)=>`<div class="cart-row"><span><strong>${escapeHTML(i.name)}</strong> — ${i.amountLabel} × <strong>${i.quantity}</strong></span><span class="cart-item-actions"><strong>${formatRupees(i.price*i.amount*i.quantity)}</strong><button type="button" data-decrease="${n}" aria-label="Remove one ${escapeHTML(i.name)}">−</button><button type="button" data-increase="${n}" aria-label="Add one ${escapeHTML(i.name)}">+</button><button type="button" data-remove="${n}">Remove all</button></span></div>`).join("");const total=cart.reduce((s,i)=>s+i.price*i.amount*i.quantity,0);if(cartTotal)cartTotal.textContent=formatRupees(total);}
if(grid)grid.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const p=products.find(x=>x.id===Number(b.dataset.add));if(!p)return;const card=b.closest('.product-card'),amount=Number(card.querySelector('select').value),amountLabel=card.querySelector('select').selectedOptions[0].textContent;const old=cart.find(x=>x.id===p.id&&x.amount===amount);if(old)old.quantity++;else cart.push({id:p.id,name:p.name,price:Number(p.price),unit:p.unit,amount,amountLabel,quantity:1});updateCart();b.innerHTML='Added <span>✓</span>';setTimeout(()=>b.innerHTML='Add to cart <span>+</span>',800);});
if(cartItems)cartItems.addEventListener('click',e=>{const plus=e.target.closest('[data-increase]'),minus=e.target.closest('[data-decrease]'),remove=e.target.closest('[data-remove]');if(plus){cart[Number(plus.dataset.increase)].quantity++;updateCart();}else if(minus){const i=Number(minus.dataset.decrease);if(cart[i].quantity>1)cart[i].quantity--;else cart.splice(i,1);updateCart();}else if(remove){cart.splice(Number(remove.dataset.remove),1);updateCart();}});
const orderButton=document.getElementById('orderButton');if(orderButton)orderButton.addEventListener('click',()=>{if(!cart.length){alert('Your cart is empty. Please add some fruits first.');return;}const lines=cart.map(i=>`${i.name}: ${i.amountLabel} × ${i.quantity} = ${formatRupees(i.price*i.amount*i.quantity)}`),total=cart.reduce((s,i)=>s+i.price*i.amount*i.quantity,0);const message=`Hello Laxmi Fruits Shop! I would like to order:\n${lines.join('\n')}\nTotal: ${formatRupees(total)}\n\nPlease confirm availability and delivery details.`;window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,'_blank');});
document.querySelectorAll('.filter-btn').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.product-card').forEach(c=>c.style.display=b.dataset.filter==='all'||c.dataset.filter===b.dataset.filter?'':'none');}));
const menuToggle=document.getElementById('menuToggle'),navLinks=document.getElementById('navLinks');if(menuToggle&&navLinks)menuToggle.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();document.querySelectorAll('.year').forEach(x=>x.textContent=new Date().getFullYear());
renderProducts();updateCart();
// Admin login and password recovery use same-origin Netlify Functions.
async function callAdminFunction(name, payload = {}, method = 'POST') {
  const options = { method, credentials: 'same-origin', headers: {} };
  if (method !== 'GET') {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(payload);
  }
  let response;
  try {
    response = await fetch(`/.netlify/functions/${name}`, options);
  } catch {
    throw new Error('Could not reach the backend. Publish the project through Netlify with Functions enabled.');
  }
  let data = {};
  try { data = await response.json(); } catch {}
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

const loginForm = document.getElementById('adminLogin');
const panel = document.getElementById('adminPanel');
const loginScreen = document.getElementById('loginScreen');
const productForm = document.getElementById('productForm');
const adminList = document.getElementById('adminProductList');

function updateProductPriceLabel() {
  const unit = document.getElementById('productUnit')?.value || 'kg';
  const label = document.getElementById('productPriceLabel');
  if (label) label.textContent = 'Price (₹ per ' + unitPriceLabel(unit) + ')';
}
const productUnitSelect = document.getElementById('productUnit');
if (productUnitSelect) {
  productUnitSelect.addEventListener('change', updateProductPriceLabel);
  updateProductPriceLabel();
}

const SETTINGS_KEY = 'laxmiShopSettings';
function readSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'); }
  catch { return {}; }
}
function writeSettings(value) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(value)); }
function showAdmin() {
  if (loginScreen) loginScreen.hidden = true;
  if (panel) panel.hidden = false;
  renderAdminList();
  loadSettingsForm();
}
function showLogin() {
  if (panel) panel.hidden = true;
  if (loginScreen) loginScreen.hidden = false;
}

if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = document.getElementById('loginError');
    const submit = loginForm.querySelector('button[type="submit"]');
    error.style.display = 'none';
    submit.disabled = true;
    submit.textContent = 'Checking…';
    try {
      await callAdminFunction('admin-login', { password: document.getElementById('adminPassword').value });
      document.getElementById('adminPassword').value = '';
      showAdmin();
    } catch (err) {
      error.textContent = err.message || 'Login failed. Check your password and backend setup.';
      error.style.display = 'block';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Login to admin';
    }
  });
}

// Restore the admin screen only when the server validates the signed HttpOnly session cookie.
if (loginForm) {
  callAdminFunction('admin-session', {}, 'GET')
    .then((result) => { if (result.authenticated) showAdmin(); })
    .catch(() => showLogin());
}

// Forgot-password flow: Twilio sends the OTP; Supabase updates the admin password.
const forgotButton = document.getElementById('forgotPasswordButton');
const forgotPanel = document.getElementById('forgotPasswordPanel');
const sendOtpButton = document.getElementById('sendResetOtp');
const resetForm = document.getElementById('resetPasswordForm');
const resetStatus = document.getElementById('resetStatus');
if (forgotButton && forgotPanel) {
  forgotButton.addEventListener('click', () => {
    forgotPanel.hidden = !forgotPanel.hidden;
    resetStatus.textContent = '';
  });
}
if (sendOtpButton) {
  sendOtpButton.addEventListener('click', async () => {
    sendOtpButton.disabled = true;
    sendOtpButton.textContent = 'Sending…';
    resetStatus.textContent = '';
    try {
      await callAdminFunction('start-password-reset');
      resetForm.hidden = false;
      sendOtpButton.hidden = true;
      resetStatus.textContent = 'OTP request accepted. Check the registered admin phone for the code.';
    } catch (err) {
      resetStatus.textContent = err.message || 'Could not send OTP. Check the backend and SMS-provider setup.';
    } finally {
      sendOtpButton.disabled = false;
      sendOtpButton.textContent = 'Send OTP';
    }
  });
}
if (resetForm) {
  resetForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const otp = document.getElementById('resetOtp').value.trim();
    const newPass = document.getElementById('resetNewPassword').value;
    const confirmPass = document.getElementById('resetConfirmPassword').value;
    if (newPass.length < 6) {
      resetStatus.textContent = 'The new password must contain at least 6 characters.';
      return;
    }
    if (newPass !== confirmPass) {
      resetStatus.textContent = 'The new password and confirmation do not match.';
      return;
    }
    const submit = resetForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Verifying…';
    resetStatus.textContent = '';
    try {
      await callAdminFunction('complete-password-reset', { otp, newPassword: newPass });
      resetForm.reset();
      resetForm.hidden = true;
      forgotPanel.hidden = true;
      sendOtpButton.hidden = false;
      document.getElementById('adminPassword').value = '';
      alert('Admin password reset successfully. Please log in with your new password.');
      showLogin();
    } catch (err) {
      resetStatus.textContent = err.message || 'OTP verification or password reset failed.';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Verify OTP & reset password';
    }
  });
}

const passwordForm = document.getElementById('changePasswordForm');
if (passwordForm) {
  passwordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const current = document.getElementById('currentAdminPassword').value;
    const newPass = document.getElementById('newAdminPassword').value;
    const confirmPass = document.getElementById('confirmAdminPassword').value;
    if (newPass.length < 6) { alert('New password must contain at least 6 characters.'); return; }
    if (newPass !== confirmPass) { alert('New password and confirmation do not match.'); return; }
    const submit = passwordForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await callAdminFunction('change-admin-password', { currentPassword: current, newPassword: newPass });
      passwordForm.reset();
      passwordForm.hidden = true;
      showLogin();
      alert('Admin password updated. Please log in again using the new password.');
    } catch (err) {
      alert(err.message || 'Could not update password. Check the backend setup.');
    } finally {
      submit.disabled = false;
    }
  });
}

const passwordSettingsButton = document.getElementById('showPasswordSettings');
if (passwordSettingsButton) {
  passwordSettingsButton.addEventListener('click', () => {
    const form = document.getElementById('changePasswordForm');
    form.hidden = !form.hidden;
    passwordSettingsButton.setAttribute('aria-expanded', String(!form.hidden));
  });
}
const cancelPasswordButton = document.getElementById('cancelPasswordChange');
if (cancelPasswordButton) {
  cancelPasswordButton.addEventListener('click', () => {
    const form = document.getElementById('changePasswordForm');
    form.reset();
    form.hidden = true;
    passwordSettingsButton?.setAttribute('aria-expanded', 'false');
  });
}

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.togglePassword);
    if (!input) return;
    const showing = input.type === 'password';
    input.type = showing ? 'text' : 'password';
    button.textContent = showing ? '🙈' : '👁';
    button.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
  });
});

const logout = document.getElementById('logoutButton');
if (logout) {
  logout.addEventListener('click', async () => {
    try { await callAdminFunction('admin-logout'); } catch {}
    document.getElementById('adminPassword').value = '';
    showLogin();
  });
}

function renderAdminList(){if(!adminList)return;adminList.innerHTML=getProducts().map(p=>`<div class="admin-product">${p.image?`<img src="${p.image}" alt="">`:`<span style="font-size:28px">${p.emoji||'🍏'}</span>`}<div class="admin-product-info"><strong>${escapeHTML(p.name)}</strong><small>${formatRupees(p.price)} / ${unitPriceLabel(p.unit||'kg')}</small></div><div><button type="button" data-edit="${p.id}">Edit</button><button type="button" class="danger" data-delete="${p.id}">Delete</button></div></div>`).join('');}
function fileAsData(file){return new Promise((resolve,reject)=>{if(!file){resolve('');return;}if(file.size>1500000){reject(new Error('Please choose an image smaller than 1.5 MB.'));return;}const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});}
if(productForm){productForm.addEventListener('submit',async e=>{e.preventDefault();try{const id=Number(document.getElementById('editId').value),all=getProducts(),old=all.find(p=>p.id===id),file=document.getElementById('productImage').files[0],uploaded=await fileAsData(file);const item={id:id||Date.now(),name:document.getElementById('productName').value.trim(),description:document.getElementById('productDescription').value.trim(),price:Number(document.getElementById('productPrice').value),unit:document.getElementById('productUnit').value,category:document.getElementById('productCategory').value,emoji:document.getElementById('productEmoji').value.trim()||'🍏',image:uploaded||(old&&old.image)||''};if(!item.name||!Number.isFinite(item.price)||item.price<=0){alert('Enter a valid fruit name and price.');return;}const updated=id?all.map(p=>p.id===id?item:p):[...all,item];saveProducts(updated);products=updated;productForm.reset();document.getElementById('editId').value='';document.getElementById('saveProductButton').textContent='Add fruit';renderAdminList();renderProducts();alert('Fruit saved successfully.');}catch(err){alert(err.message||'Could not save image.');}});}
if(adminList)adminList.addEventListener('click',e=>{const del=e.target.closest('[data-delete]'),edit=e.target.closest('[data-edit]');let all=getProducts();if(del&&confirm('Delete this fruit?')){all=all.filter(p=>p.id!==Number(del.dataset.delete));saveProducts(all);products=all;renderAdminList();renderProducts();}if(edit){const p=all.find(x=>x.id===Number(edit.dataset.edit));if(!p)return;document.getElementById('editId').value=p.id;document.getElementById('productName').value=p.name;document.getElementById('productDescription').value=p.description||'';document.getElementById('productPrice').value=p.price;document.getElementById('productUnit').value=p.unit||'kg';updateProductPriceLabel();document.getElementById('productCategory').value=p.category;document.getElementById('productEmoji').value=p.emoji||'';document.getElementById('saveProductButton').textContent='Save changes';window.scrollTo({top:0,behavior:'smooth'});}});
const cancelEdit=document.getElementById('cancelEdit');if(cancelEdit)cancelEdit.addEventListener('click',()=>{productForm.reset();document.getElementById('editId').value='';document.getElementById('saveProductButton').textContent='Add fruit';});
function loadSettingsForm(){const v=readSettings();[['settingShopName','shopName'],['settingPhone','phone'],['settingAddress','address'],['settingHeading','heading'],['settingWelcome','welcome'],['settingAbout','about']].forEach(([id,k])=>{const el=document.getElementById(id);if(el)el.value=v[k]||'';});}
const settingsForm=document.getElementById('siteSettingsForm');if(settingsForm)settingsForm.addEventListener('submit',async e=>{e.preventDefault();try{const old=readSettings(),banner=await fileAsData(document.getElementById('settingBanner').files[0]);const v={shopName:document.getElementById('settingShopName').value,phone:document.getElementById('settingPhone').value,address:document.getElementById('settingAddress').value,heading:document.getElementById('settingHeading').value,welcome:document.getElementById('settingWelcome').value,about:document.getElementById('settingAbout').value,banner:banner||old.banner||''};writeSettings(v);applySiteSettings();alert('Website information saved in this browser.');}catch(err){alert(err.message||'Could not save photo.');}});
const resetBtn=document.getElementById('resetProducts');if(resetBtn)resetBtn.addEventListener('click',()=>{if(confirm('Restore the default fruit list?')){localStorage.removeItem(STORE_KEY);products=DEFAULT_PRODUCTS;renderAdminList();renderProducts();}});
function applySiteSettings(){const v=readSettings();const heading=document.querySelector('.hero h1'),welcome=document.querySelector('.hero-text'),shopNameEls=document.querySelectorAll('.logo');if(heading&&v.heading)heading.textContent=v.heading;if(welcome&&v.welcome)welcome.textContent=v.welcome;if(v.shopName)shopNameEls.forEach(el=>el.textContent='🍃 '+v.shopName);const phoneLink=document.querySelector('a[href^="tel:"]');if(phoneLink&&v.phone){phoneLink.href='tel:'+v.phone.replace(/[^0-9+]/g,'');phoneLink.textContent='Call '+v.phone;}const address=document.querySelector('.showcase-address');if(address&&v.address)address.textContent='📍 '+v.address;const banner=document.querySelector('.showcase-photo img');if(banner&&v.banner)banner.src=v.banner;}
applySiteSettings();
