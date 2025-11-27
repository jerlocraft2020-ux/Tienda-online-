// Local storage keys
const KEY_PRODUCTS = 'skincare_products_v2';
const KEY_CART = 'skincare_cart_v2';
const KEY_USERS = 'skincare_users_v1';

// Elements
const productsGrid = document.getElementById('productsGrid');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('search');
const cartBar = document.getElementById('cartBar');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const btnToggleCart = document.getElementById('btnToggleCart');
const btnCheckout = document.getElementById('btnCheckout');
const cartPanel = document.getElementById('cartPanel');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalContent = document.getElementById('modalContent');
const btnOpenLogin = document.getElementById('btnOpenLogin');
const btnOpenRegister = document.getElementById('btnOpenRegister');
const currentUserEl = document.getElementById('currentUser');

// State
let products = loadProducts();
let cart = loadCart();
let users = loadUsers();
let currentUser = null;

// --- Utilities ---
function formatPrice(v){ return '$' + Number(v).toFixed(2); }
function saveProducts(){ localStorage.setItem(KEY_PRODUCTS, JSON.stringify(products)); }
function loadProducts(){ const raw = localStorage.getItem(KEY_PRODUCTS); return raw ? JSON.parse(raw) : defaultProducts(); }
function saveCart(){ localStorage.setItem(KEY_CART, JSON.stringify(cart)); updateCartUI(); }
function loadCart(){ const raw = localStorage.getItem(KEY_CART); return raw ? JSON.parse(raw) : {}; }
function saveUsers(){ localStorage.setItem(KEY_USERS, JSON.stringify(users)); }
function loadUsers(){ const raw = localStorage.getItem(KEY_USERS); return raw ? JSON.parse(raw) : {}; }

// Default products
function defaultProducts(){
  return [
    { id:'p1', name:'Hydrating Moisturizer', price:24.99, category:'Moisturizer', desc:'Lightweight cream that locks moisture and soothes dry skin.', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyritmcg3W2yAGGej6W-__6Rs8ow1oXlnH0w&s'},
    { id:'p2', name:'Vitamin C Serum', price:29.99, category:'Serum', desc:'Brightens skin and reduces dark spots with stable vitamin C.', img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrkq4pereKI3Wki_PAsgbbxspdZ6ffEQNg9w&s' },
    { id:'p3', name:'Gentle Cleanser', price:14.50, category:'Cleanser', desc:'Removes impurities while preserving natural oils.', img:'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=60' },
    { id:'p4', name:'SPF 50 Sunscreen', price:19.99, category:'Sunscreen', desc:'Broad spectrum protection with lightweight finish.', img:'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?auto=format&fit=crop&w=800&q=60' },
    { id:'p5', name:'Soothing Toner', price:18.75, category:'Toner', desc:'Calms and refreshes skin while balancing pH levels.', img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTE8pGaecuXqco4X_nrqG-5he47AnDGGoDz9A&s' },
    { id:'p6', name:'Retinol Night Cream', price:34.99, category:'Night Cream', desc:'Reduces fine lines and improves skin texture overnight.', img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUbIaW7M40UZG2ofLh35s4oOPh_z9I0qExbw&s' }
  ];
}

// Rendering
function renderProducts(list=products){
  productsGrid.innerHTML = '';
  if(list.length === 0){
    productsGrid.innerHTML = '<div class="small">No products found.</div>'; 
    return; 
  }
  
  list.forEach(p=>{
    const div = document.createElement('div'); 
    div.className='card';
    div.innerHTML = `
      <div class="thumb" style="background-image:url('${p.img || 'https://via.placeholder.com/400'}')"></div>
      <div class="title">${escapeHtml(p.name)}</div>
      <div class="category small">${escapeHtml(p.category)}</div>
      <div class="small">${escapeHtml(p.desc)}</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
        <div class="price">${formatPrice(p.price)}</div>
        <div style="margin-left:auto" class="actions">
          <button data-id="${p.id}" class="btn add">Agregar</button>
          <button data-id="${p.id}" class="btn ghost view">Ver</button>
        </div>
      </div>`;
    productsGrid.appendChild(div);
  });

  productsGrid.querySelectorAll('.add').forEach(b => 
    b.addEventListener('click', (e)=>{
      const id = b.getAttribute('data-id'); addToCart(id); animateBtn(b);
    })
  );
  
  productsGrid.querySelectorAll('.view').forEach(b => 
    b.addEventListener('click', ()=>{
      const id = b.getAttribute('data-id'); openProductModal(id);
    })
  );
}

function renderCategoryOptions(){
  const cats = Array.from(new Set(products.map(p=>p.category)));
  categoryFilter.innerHTML = '<option value="">Todas las categorías</option>' + 
    cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
}

function updateCartUI(){
  const ids = Object.keys(cart);
  let items = 0; let total=0;
  ids.forEach(id=>{
    const qty = cart[id].qty || 0; 
    const prod = products.find(p=>p.id===id);
    if(prod){ items += qty; total += prod.price * qty; }
  });
  cartCountEl.textContent = items + ' items';
  cartTotalEl.textContent = formatPrice(total);

  if(cartPanel.style.display === 'block') renderCartPanel();
}

function renderCartPanel(){
  cartPanel.innerHTML = '';
  const ids = Object.keys(cart);
  if(ids.length === 0){ 
    cartPanel.innerHTML = '<div style="padding:12px">Carrito vacío</div>'; 
    return; 
  }

  ids.forEach(id=>{
    const prod = products.find(p=>p.id===id);
    if(!prod) return;

    const item = cart[id];
    const node = document.createElement('div'); 
    node.className='cart-item';
    node.innerHTML = `
      <div style="width:56px;height:56px;background-image:url('${prod.img}');background-size:cover;border-radius:8px"></div>
      <div class="meta">
        <div style="font-weight:800">${escapeHtml(prod.name)}</div>
        <div class="small">${escapeHtml(prod.category)} • ${formatPrice(prod.price)}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <div class="qty-controls">
          <button class="btn ghost" data-dec="${id}">-</button>
          <div style="padding:6px">${item.qty}</div>
          <button class="btn ghost" data-inc="${id}">+</button>
        </div>
        <button class="btn" data-rem="${id}">Eliminar</button>
      </div>
    `;
    cartPanel.appendChild(node);
  });

  cartPanel.querySelectorAll('[data-inc]').forEach(b=>
    b.addEventListener('click', ()=>{
      changeQty(b.getAttribute('data-inc'), (cart[b.getAttribute('data-inc')].qty||0)+1);
    })
  );

  cartPanel.querySelectorAll('[data-dec]').forEach(b=>
    b.addEventListener('click', ()=>{
      const id=b.getAttribute('data-dec');
      changeQty(id, (cart[id].qty||1)-1);
    })
  );

  cartPanel.querySelectorAll('[data-rem]').forEach(b=>
    b.addEventListener('click', ()=>{
      const id=b.getAttribute('data-rem');
      if(confirm('Eliminar producto?')) removeFromCart(id);
    })
  );
}

// Cart ops
function addToCart(id){
  if(!cart[id]) cart[id] = { qty:0 };
  cart[id].qty += 1;
  saveCart();
}
function removeFromCart(id){
  delete cart[id]; 
  saveCart();
}
function changeQty(id, qty){
  if(qty <= 0){ removeFromCart(id); return; }
  cart[id].qty = qty; 
  saveCart();
}

// Modals
function openModal(html){
  modalContent.innerHTML = html; 
  modalBackdrop.style.display='flex';
}
function closeModal(){
  modalBackdrop.style.display='none'; 
  modalContent.innerHTML='';
}
modalBackdrop.addEventListener('click', (e)=>{ 
  if(e.target === modalBackdrop) closeModal(); 
});

// Login modal
function openLogin(){
  openModal(`
    <h3>Iniciar sesión</h3>
    <div style="display:flex;flex-direction:column;gap:8px">
      <input id="m_user" placeholder="Usuario" />
      <input id="m_pass" placeholder="Contraseña" type="password" />
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">
        <button id="m_cancel" class="btn ghost">Cancelar</button>
        <button id="m_login" class="btn">Entrar</button>
      </div>
    </div>
  `);

  document.getElementById('m_cancel').addEventListener('click', closeModal);

  document.getElementById('m_login').addEventListener('click', ()=>{
    const u = document.getElementById('m_user').value.trim(); 
    const p = document.getElementById('m_pass').value.trim();

    if(!u || !p){ alert('Completa ambos campos'); return; }

    if(users[u] && users[u].pass === p){
      currentUser = u;
      currentUserEl.textContent = u;
      closeModal();
      alert('Bienvenido ' + u);
    } else {
      alert('Credenciales inválidas');
    }
  });
}

// Register modal
function openRegister(){
  openModal(`
    <h3>Crear cuenta</h3>
    <div style="display:grid;gap:8px">
      <input id="r_user" placeholder="Usuario" />
      <input id="r_pass" placeholder="Contraseña" type="password" />
      <div class="form-row">
        <input id="r_birth" type="date" placeholder="Fecha de nacimiento" />
        <select id="r_gender">
          <option value="">Género</option>
          <option value="Masculino">Masculino</option>
          <option value="Femenino">Femenino</option>
          <option value="Otro">Otro</option>
        </select>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
        <button id="r_cancel" class="btn ghost">Cancelar</button>
        <button id="r_create" class="btn">Registrar</button>
      </div>
    </div>
  `);

  document.getElementById('r_cancel').addEventListener('click', closeModal);

  document.getElementById('r_create').addEventListener('click', ()=>{
    const u = document.getElementById('r_user').value.trim();
    const p = document.getElementById('r_pass').value.trim();
    const birth = document.getElementById('r_birth').value;
    const gender = document.getElementById('r_gender').value;

    if(!u||!p||!birth||!gender){
      alert('Completa todos los campos');
      return;
    }

    if(users[u]){
      alert('Usuario ya existe');
      return;
    }

    users[u] = { pass:p, birth, gender };
    saveUsers();
    currentUser = u;
    currentUserEl.textContent = u;
    closeModal();
    alert('Cuenta creada y sesión iniciada');
  });
}

// Product modal
function openProductModal(id){
  const p = products.find(x=>x.id===id);
  if(!p) return;

  openModal(`
    <h3>${escapeHtml(p.name)}</h3>
    <div style="display:flex;gap:12px;align-items:center">
      <div style="width:160px;height:120px;background-image:url('${p.img}');background-size:cover;border-radius:8px"></div>
      <div>
        <div class="small">${escapeHtml(p.category)}</div>
        <div style="font-weight:800;margin-top:6px">${formatPrice(p.price)}</div>
        <p class="small" style="margin-top:8px">${escapeHtml(p.desc)}</p>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button id="pm_add" class="btn">Agregar al carrito</button>
          <button id="pm_close" class="btn ghost">Cerrar</button>
        </div>
      </div>
    </div>
  `);

  document.getElementById('pm_close').addEventListener('click', closeModal);
  document.getElementById('pm_add').addEventListener('click', ()=>{
    addToCart(id); 
    closeModal(); 
    alert('Añadido al carrito');
  });
}

// Events
btnOpenLogin.addEventListener('click', openLogin);
btnOpenRegister.addEventListener('click', openRegister);

btnToggleCart.addEventListener('click', ()=>{
  cartPanel.style.display = cartPanel.style.display === 'block' ? 'none' : 'block'; 
  if(cartPanel.style.display==='block') renderCartPanel();
});

btnCheckout.addEventListener('click', ()=>{
  if(Object.keys(cart).length===0){
    alert('Carrito vacío');
    return;
  }
  alert('Pago simulado. Gracias por tu compra.');
  cart = {}; 
  saveCart(); 
  renderCartPanel();
});

searchInput.addEventListener('input', debounce(()=>{
  applyFilters();
},220));

categoryFilter.addEventListener('change', applyFilters);

// Helpers
function applyFilters(){
  const q = searchInput.value.trim().toLowerCase(); 
  const cat = categoryFilter.value;
  const out = products.filter(p=>{
    const inQ = !q || (p.name+' '+p.desc+' '+p.category).toLowerCase().includes(q);
    const inCat = !cat || p.category===cat;
    return inQ && inCat;
  });
  renderProducts(out);
}

function animateBtn(btn){
  btn.style.transform='scale(1.06)';
  setTimeout(()=>btn.style.transform='scale(1)',140);
}
function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function debounce(fn, wait){
  let t; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args), wait); };
}

// init app
function init(){
  users = loadUsers();
  products = loadProducts();
  renderCategoryOptions();
  renderProducts();
  cart = loadCart();
  updateCartUI();
}

init();

// expose for debugging
window._skincare = { products, cart, users };
