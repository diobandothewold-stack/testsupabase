// Main Application Logic for Coffee & Bakery POS System

import { INITIAL_PRODUCTS, INITIAL_MEMBERS, INITIAL_USERS, INITIAL_ORDERS } from './data.js';
import { SUPABASE_CONFIG } from './config.js';

// --- Supabase Client Management ---
let supabaseClient = null;

function initSupabase() {
  const creds = SUPABASE_CONFIG.getCredentials();
  const statusDot = document.getElementById('supabase-status-dot');
  const statusText = document.getElementById('supabase-status-text');

  if (creds.url && creds.anonKey && creds.url.startsWith('http') && creds.anonKey.length > 20) {
    try {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        supabaseClient = window.supabase.createClient(creds.url, creds.anonKey);
        if (statusDot && statusText) {
          statusDot.style.background = '#10b981'; // Green
          statusText.textContent = 'Supabase: Connected';
        }
        return true;
      }
    } catch (err) {
      console.warn('Supabase Init Warning:', err);
    }
  }

  // Fallback to LocalStorage mode
  supabaseClient = null;
  if (statusDot && statusText) {
    statusDot.style.background = '#f59e0b'; // Amber
    statusText.textContent = 'Supabase: Offline Mode';
  }
  return false;
}

// --- State Management ---
class POSState {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('pos_user')) || null;
    this.products = JSON.parse(localStorage.getItem('pos_products')) || INITIAL_PRODUCTS;
    this.members = JSON.parse(localStorage.getItem('pos_members')) || INITIAL_MEMBERS;
    this.users = JSON.parse(localStorage.getItem('pos_users')) || INITIAL_USERS;
    this.orders = JSON.parse(localStorage.getItem('pos_orders')) || INITIAL_ORDERS;
    
    this.cart = [];
    this.selectedCategory = 'all';
    this.selectedMember = null;
    this.pointsToRedeem = 0;
    this.discountAmount = 0;
    this.pendingCustomItem = null;
    this.selectedPaymentMethod = 'cash';
  }

  saveProducts() {
    localStorage.setItem('pos_products', JSON.stringify(this.products));
    // Optional Supabase Async Sync
    if (supabaseClient) {
      this.products.forEach(async (p) => {
        try {
          await supabaseClient.from('products').upsert({
            id: p.id,
            name: p.name,
            name_th: p.nameTh,
            category: p.category,
            price: p.price,
            stock: p.stock
          });
        } catch (e) { /* ignore offline errors */ }
      });
    }
  }

  saveMembers() {
    localStorage.setItem('pos_members', JSON.stringify(this.members));
    if (supabaseClient) {
      this.members.forEach(async (m) => {
        try {
          await supabaseClient.from('members').upsert({
            id: m.id,
            name: m.name,
            phone: m.phone,
            points: m.points,
            tier: m.tier
          });
        } catch (e) { /* ignore */ }
      });
    }
  }

  saveOrders() {
    localStorage.setItem('pos_orders', JSON.stringify(this.orders));
  }

  async syncOrderToSupabase(order) {
    if (supabaseClient) {
      try {
        await supabaseClient.from('orders').insert({
          id: order.id,
          timestamp: order.timestamp,
          subtotal: order.subtotal,
          discount: order.discount,
          total: order.total,
          payment_method: order.paymentMethod,
          member_id: order.memberId,
          member_name: order.memberName,
          points_earned: order.pointsEarned,
          points_redeemed: order.pointsRedeemed,
          cashier_name: order.cashierName,
          items_json: JSON.stringify(order.items)
        });
      } catch (err) {
        console.warn('Order sync to Supabase failed:', err);
      }
    }
  }

  saveUser(user) {
    this.currentUser = user;
    if (user) {
      localStorage.setItem('pos_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pos_user');
    }
  }
}

const state = new POSState();

// --- Web Audio API Sound Effects ---
class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playClick() {
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) { /* ignore audio errors */ }
  }

  playSuccess() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 0.4);
    } catch (e) { /* ignore */ }
  }
}

const sounds = new SoundEffects();

// --- Toast Notifications ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'danger') icon = '⚠️';

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- App Initialization & View Controller ---
document.addEventListener('DOMContentLoaded', () => {
  initSupabase();
  setupNavigation();
  setupLogin();
  setupPOSGrid();
  setupCartLogic();
  setupCustomizationModal();
  setupMemberSystem();
  setupPaymentSystem();
  setupInventoryView();
  setupReportsView();
  setupSupabaseModal();
  updateTimeDisplay();
  setInterval(updateTimeDisplay, 1000);

  // Check login state
  if (state.currentUser) {
    document.getElementById('login-modal').classList.remove('active');
    updateUserDisplay();
  }
});

function updateTimeDisplay() {
  const now = new Date();
  const el = document.getElementById('current-time');
  if (el) {
    el.textContent = now.toLocaleDateString('th-TH', { 
      day: 'numeric', month: 'short', year: 'numeric' 
    }) + ' ' + now.toLocaleTimeString('th-TH');
  }
}

// --- Supabase Config Modal ---
function setupSupabaseModal() {
  const statusBtn = document.getElementById('supabase-status-btn');
  const modal = document.getElementById('supabase-modal');
  const form = document.getElementById('supabase-config-form');
  const urlInput = document.getElementById('supa-url-input');
  const keyInput = document.getElementById('supa-key-input');
  const testBtn = document.getElementById('supa-test-btn');
  const resetBtn = document.getElementById('supa-reset-btn');

  statusBtn.addEventListener('click', () => {
    sounds.playClick();
    const creds = SUPABASE_CONFIG.getCredentials();
    urlInput.value = creds.url || '';
    keyInput.value = creds.anonKey || '';
    modal.classList.add('active');
  });

  testBtn.addEventListener('click', async () => {
    sounds.playClick();
    const url = urlInput.value.trim();
    const key = keyInput.value.trim();

    if (!url || !key) {
      showToast('กรุณากรอกข้อมูล Supabase URL และ Anon Key ให้ครบถ้วน', 'danger');
      return;
    }

    try {
      const testClient = window.supabase.createClient(url, key);
      const { data, error } = await testClient.from('products').select('count', { count: 'exact', head: true });
      if (error && error.code !== 'PGRST116') {
        showToast(`เชื่อมต่อได้ แต่มี Warning: ${error.message}`, 'info');
      } else {
        showToast('เชื่อมต่อกับ Supabase Database สำเร็จ!', 'success');
      }
    } catch (e) {
      showToast(`การเชื่อมต่อล้มเหลว: ${e.message}`, 'danger');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sounds.playSuccess();
    const url = urlInput.value.trim();
    const key = keyInput.value.trim();

    SUPABASE_CONFIG.saveCredentials(url, key);
    initSupabase();
    showToast('บันทึกการตั้งค่า Supabase เรียบร้อยแล้ว', 'success');
    modal.classList.remove('active');
  });

  resetBtn.addEventListener('click', () => {
    sounds.playClick();
    SUPABASE_CONFIG.clearCredentials();
    const creds = SUPABASE_CONFIG.getCredentials();
    urlInput.value = creds.url;
    keyInput.value = creds.anonKey;
    initSupabase();
    showToast('ล้างค่าการตั้งค่าภายนอกเรียบร้อยแล้ว (รีเซ็ตเป็น Default ใน config.js)', 'info');
  });
}

// --- Navigation ---
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      sounds.playClick();
      const targetView = item.getAttribute('data-view');
      
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));
      const activeView = document.getElementById(`view-${targetView}`);
      if (activeView) activeView.classList.add('active');

      const categoryBar = document.getElementById('category-bar');
      const cartPanel = document.getElementById('cart-panel');
      if (targetView === 'pos') {
        categoryBar.style.display = 'flex';
        cartPanel.style.display = 'flex';
      } else {
        categoryBar.style.display = 'none';
        cartPanel.style.display = 'none';
      }

      if (targetView === 'inventory') renderInventoryTable();
      if (targetView === 'members') renderMembersTable();
      if (targetView === 'reports') renderReportsView();
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-close-modal');
      document.getElementById(modalId).classList.remove('active');
    });
  });
}

// --- Login System ---
function setupLogin() {
  const loginForm = document.getElementById('login-form');
  const roleSelect = document.getElementById('login-role-select');
  const pinInput = document.getElementById('login-pin');
  const logoutBtn = document.getElementById('logout-btn');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const userId = roleSelect.value;
    const enteredPin = pinInput.value.trim();

    const user = state.users.find(u => u.id === userId && u.pin === enteredPin);
    if (user) {
      state.saveUser(user);
      sounds.playSuccess();
      showToast(`เข้าสู่ระบบสำเร็จในฐานะ: ${user.name}`, 'success');
      document.getElementById('login-modal').classList.remove('active');
      updateUserDisplay();
      pinInput.value = '';
    } else {
      showToast('รหัส PIN ไม่ถูกต้อง (Cashier: 1234, Admin: 8888)', 'danger');
    }
  });

  logoutBtn.addEventListener('click', () => {
    sounds.playClick();
    if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
      state.saveUser(null);
      document.getElementById('login-modal').classList.add('active');
      showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
    }
  });
}

function updateUserDisplay() {
  if (state.currentUser) {
    document.getElementById('user-name-display').textContent = state.currentUser.name;
    document.getElementById('user-role-display').textContent = state.currentUser.role.toUpperCase();
    document.getElementById('user-avatar-display').textContent = state.currentUser.avatar;
    
    const addProductBtn = document.getElementById('add-product-btn');
    if (addProductBtn) {
      addProductBtn.style.display = state.currentUser.role === 'admin' ? 'block' : 'none';
    }
  }
}

// --- POS & Products Grid ---
function setupPOSGrid() {
  const grid = document.getElementById('products-grid');
  const searchInput = document.getElementById('search-input');
  const categoryPills = document.querySelectorAll('.cat-pill');

  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      sounds.playClick();
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.selectedCategory = pill.getAttribute('data-category');
      renderProductsGrid();
    });
  });

  searchInput.addEventListener('input', () => {
    renderProductsGrid();
  });

  renderProductsGrid();
}

function renderProductsGrid() {
  const grid = document.getElementById('products-grid');
  const query = document.getElementById('search-input').value.toLowerCase().trim();

  let filtered = state.products;

  if (state.selectedCategory !== 'all') {
    filtered = filtered.filter(p => p.category === state.selectedCategory);
  }

  if (query) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.nameTh.includes(query)
    );
  }

  grid.innerHTML = '';

  filtered.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';

    let stockBadgeHTML = '';
    if (p.stock !== null) {
      if (p.stock <= 0) {
        stockBadgeHTML = `<div class="stock-badge out">หมด</div>`;
      } else if (p.stock <= 5) {
        stockBadgeHTML = `<div class="stock-badge low">เหลือ ${p.stock}</div>`;
      } else {
        stockBadgeHTML = `<div class="stock-badge ok">สต็อก: ${p.stock}</div>`;
      }
    }

    card.innerHTML = `
      <div class="product-img-wrapper">
        <img src="${p.image}" alt="${p.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80'">
        ${stockBadgeHTML}
      </div>
      <div class="product-info">
        <div class="product-title">${p.name}</div>
        <div class="product-title-th">${p.nameTh}</div>
        <div class="product-footer">
          <div class="product-price">฿${p.price}</div>
          <button class="add-btn">+</button>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      sounds.playClick();
      if (p.stock !== null && p.stock <= 0) {
        showToast('สินค้าชิ้นนี้หมดแล้ว ไม่สามารถเพิ่มในตะกร้าได้', 'danger');
        return;
      }
      if (p.isCustomizable) {
        openCustomizationModal(p);
      } else {
        addToCart({
          id: p.id,
          name: p.nameTh,
          price: p.price,
          options: '',
          quantity: 1,
          originalProduct: p
        });
      }
    });

    grid.appendChild(card);
  });
}

// --- Cart Logic ---
function setupCartLogic() {
  const clearCartBtn = document.getElementById('clear-cart-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  clearCartBtn.addEventListener('click', () => {
    sounds.playClick();
    if (state.cart.length === 0) return;
    if (confirm('คุณต้องการล้างรายการสินค้าในตะกร้าหรือไม่?')) {
      state.cart = [];
      state.pointsToRedeem = 0;
      state.discountAmount = 0;
      renderCart();
    }
  });

  checkoutBtn.addEventListener('click', () => {
    sounds.playClick();
    if (state.cart.length === 0) return;
    openPaymentModal();
  });

  renderCart();
}

function addToCart(cartItem) {
  const existing = state.cart.find(item => item.id === cartItem.id && item.options === cartItem.options);

  if (existing) {
    if (cartItem.originalProduct && cartItem.originalProduct.stock !== null) {
      if (existing.quantity + 1 > cartItem.originalProduct.stock) {
        showToast(`จำนวนในตะกร้าเกินสต็อกที่มีอยู่ (${cartItem.originalProduct.stock} ชิ้น)`, 'danger');
        return;
      }
    }
    existing.quantity += 1;
  } else {
    state.cart.push(cartItem);
  }

  showToast(`เพิ่ม ${cartItem.name} ลงตะกร้าแล้ว`, 'success');
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const badge = document.getElementById('cart-item-count-badge');
  const subtotalEl = document.getElementById('summary-subtotal');
  const discountRow = document.getElementById('discount-row');
  const discountPtsVal = document.getElementById('discount-pts-val');
  const discountEl = document.getElementById('summary-discount');
  const totalEl = document.getElementById('summary-total');
  const pointsEarnedEl = document.getElementById('summary-points-earned');
  const checkoutBtn = document.getElementById('checkout-btn');

  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = totalCount;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart-state">
        <div class="empty-cart-icon">☕</div>
        <p>ยังไม่มีรายการในตะกร้า<br><span style="font-size: 0.8rem;">เลือกกาแฟหรือเบเกอรี่ทางด้านซ้าย</span></p>
      </div>
    `;
    subtotalEl.textContent = '฿0';
    discountRow.style.display = 'none';
    totalEl.textContent = '฿0';
    pointsEarnedEl.textContent = '0';
    checkoutBtn.disabled = true;
    return;
  }

  checkoutBtn.disabled = false;
  container.innerHTML = '';

  let subtotal = 0;

  state.cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-top">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">฿${itemTotal}</div>
      </div>
      ${item.options ? `<div class="cart-item-opts">${item.options}</div>` : ''}
      <div class="cart-item-bottom">
        <div style="font-size: 0.8rem; color: var(--text-muted);">฿${item.price} / ชิ้น</div>
        <div class="qty-control">
          <button class="qty-btn dec-btn">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn inc-btn">+</button>
        </div>
      </div>
    `;

    el.querySelector('.dec-btn').addEventListener('click', () => {
      sounds.playClick();
      if (item.quantity > 1) {
        item.quantity -= 1;
      } else {
        state.cart.splice(index, 1);
      }
      renderCart();
    });

    el.querySelector('.inc-btn').addEventListener('click', () => {
      sounds.playClick();
      if (item.originalProduct && item.originalProduct.stock !== null) {
        if (item.quantity + 1 > item.originalProduct.stock) {
          showToast(`เกินจำนวนสต็อกที่มีอยู่ (${item.originalProduct.stock})`, 'danger');
          return;
        }
      }
      item.quantity += 1;
      renderCart();
    });

    container.appendChild(el);
  });

  const netTotal = Math.max(0, subtotal - state.discountAmount);
  subtotalEl.textContent = `฿${subtotal}`;

  if (state.discountAmount > 0) {
    discountRow.style.display = 'flex';
    discountPtsVal.textContent = state.pointsToRedeem;
    discountEl.textContent = `-฿${state.discountAmount}`;
  } else {
    discountRow.style.display = 'none';
  }

  totalEl.textContent = `฿${netTotal}`;
  const pointsEarned = Math.floor(netTotal / 50);
  pointsEarnedEl.textContent = pointsEarned;
}

// --- Product Customization Modal ---
function setupCustomizationModal() {
  const modal = document.getElementById('custom-modal');
  const tempChips = document.querySelectorAll('#temp-chips .opt-chip');
  const sweetChips = document.querySelectorAll('#sweet-chips .opt-chip');
  const milkChips = document.querySelectorAll('#milk-chips .opt-chip');
  const toppingChips = document.querySelectorAll('#topping-chips .opt-chip');
  const confirmBtn = document.getElementById('confirm-custom-add-btn');

  let selectedTemp = 'hot';
  let selectedSweet = '50% หวานน้อย (แนะนำ)';
  let selectedMilk = 'นมสดปกติ';
  let milkAddPrice = 0;
  let selectedToppings = [];

  const updatePriceDisplay = () => {
    if (!state.pendingCustomItem) return;
    let basePrice = state.pendingCustomItem.price;
    if (selectedTemp === 'iced') basePrice = state.pendingCustomItem.priceIced || basePrice + 5;
    if (selectedTemp === 'frappe') basePrice = state.pendingCustomItem.priceFrappe || basePrice + 15;

    let toppingSum = selectedToppings.reduce((sum, t) => sum + t.addPrice, 0);
    const totalPrice = basePrice + milkAddPrice + toppingSum;

    document.getElementById('custom-calculated-price').textContent = `฿${totalPrice}`;
  };

  tempChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sounds.playClick();
      tempChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedTemp = chip.getAttribute('data-type');
      updatePriceDisplay();
    });
  });

  sweetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sounds.playClick();
      sweetChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedSweet = chip.getAttribute('data-sweet');
    });
  });

  milkChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sounds.playClick();
      milkChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedMilk = chip.getAttribute('data-milk');
      milkAddPrice = parseInt(chip.getAttribute('data-addprice')) || 0;
      updatePriceDisplay();
    });
  });

  toppingChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sounds.playClick();
      chip.classList.toggle('selected');
      const name = chip.getAttribute('data-topping');
      const addPrice = parseInt(chip.getAttribute('data-addprice')) || 0;

      if (chip.classList.contains('selected')) {
        selectedToppings.push({ name, addPrice });
      } else {
        selectedToppings = selectedToppings.filter(t => t.name !== name);
      }
      updatePriceDisplay();
    });
  });

  confirmBtn.addEventListener('click', () => {
    sounds.playClick();
    if (!state.pendingCustomItem) return;

    let tempText = 'ร้อน';
    let basePrice = state.pendingCustomItem.price;
    if (selectedTemp === 'iced') {
      tempText = 'เย็น';
      basePrice = state.pendingCustomItem.priceIced || basePrice + 5;
    }
    if (selectedTemp === 'frappe') {
      tempText = 'ปั่น';
      basePrice = state.pendingCustomItem.priceFrappe || basePrice + 15;
    }

    let toppingSum = selectedToppings.reduce((sum, t) => sum + t.addPrice, 0);
    const finalPrice = basePrice + milkAddPrice + toppingSum;

    const optionsList = [
      `ความหวาน ${selectedSweet}`,
      selectedMilk !== 'นมสดปกติ' ? selectedMilk : '',
      ...selectedToppings.map(t => t.name)
    ].filter(Boolean).join(', ');

    addToCart({
      id: state.pendingCustomItem.id,
      name: `${state.pendingCustomItem.nameTh} (${tempText})`,
      price: finalPrice,
      options: optionsList,
      quantity: 1,
      originalProduct: state.pendingCustomItem
    });

    modal.classList.remove('active');
  });

  window.openCustomizationModal = (product) => {
    state.pendingCustomItem = product;
    document.getElementById('custom-product-name').textContent = `ปรับแต่ง ${product.nameTh} (${product.name})`;
    
    selectedTemp = 'hot';
    tempChips.forEach(c => c.classList.toggle('selected', c.getAttribute('data-type') === 'hot'));
    selectedSweet = '50%';
    sweetChips.forEach(c => c.classList.toggle('selected', c.getAttribute('data-sweet') === '50%'));
    selectedMilk = 'นมสดปกติ';
    milkAddPrice = 0;
    milkChips.forEach(c => c.classList.toggle('selected', c.getAttribute('data-milk') === 'นมสดปกติ'));
    selectedToppings = [];
    toppingChips.forEach(c => c.classList.remove('selected'));

    updatePriceDisplay();
    modal.classList.add('active');
  };
}

// --- Member System & Loyalty Program ---
function setupMemberSystem() {
  const selectMemberBtn = document.getElementById('select-member-btn');
  const memberModal = document.getElementById('member-modal');
  const memberSearch = document.getElementById('modal-member-search');
  const clearSelectionBtn = document.getElementById('clear-member-selection');
  const newMemberFromModalBtn = document.getElementById('new-member-from-modal-btn');
  const registerMemberBtn = document.getElementById('register-member-btn');
  const quickAddMemberBtn = document.getElementById('quick-add-member-btn');
  const registerModal = document.getElementById('register-member-modal');
  const registerForm = document.getElementById('register-member-form');
  const redeemBtn = document.getElementById('redeem-10pts-btn');

  selectMemberBtn.addEventListener('click', () => {
    sounds.playClick();
    renderModalMemberList();
    memberModal.classList.add('active');
  });

  memberSearch.addEventListener('input', () => {
    renderModalMemberList();
  });

  clearSelectionBtn.addEventListener('click', () => {
    sounds.playClick();
    state.selectedMember = null;
    state.pointsToRedeem = 0;
    state.discountAmount = 0;
    updateCartMemberBar();
    renderCart();
    memberModal.classList.remove('active');
    showToast('ยกเลิกการเลือกสมาชิกเรียบร้อยแล้ว', 'info');
  });

  const openRegister = () => {
    sounds.playClick();
    memberModal.classList.remove('active');
    registerModal.classList.add('active');
  };

  newMemberFromModalBtn.addEventListener('click', openRegister);
  registerMemberBtn.addEventListener('click', openRegister);
  quickAddMemberBtn.addEventListener('click', openRegister);

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();

    if (state.members.some(m => m.phone === phone)) {
      showToast('เบอร์โทรศัพท์นี้ลงทะเบียนสมาชิกอยู่แล้ว', 'danger');
      return;
    }

    const newMember = {
      id: 'm' + (Date.now()),
      name: name,
      phone: phone,
      points: 10,
      tier: 'Silver',
      joinedDate: new Date().toISOString().split('T')[0]
    };

    state.members.unshift(newMember);
    state.saveMembers();
    sounds.playSuccess();
    showToast(`ลงทะเบียนสมาชิกใหม่ ${name} สำเร็จ! รับแต้มต้อนรับ 10 แต้ม`, 'success');

    state.selectedMember = newMember;
    updateCartMemberBar();
    renderCart();

    registerModal.classList.remove('active');
    document.getElementById('reg-name').value = '';
    document.getElementById('reg-phone').value = '';
    renderMembersTable();
  });

  redeemBtn.addEventListener('click', () => {
    sounds.playClick();
    if (!state.selectedMember) return;
    if (state.selectedMember.points < 10) {
      showToast('แต้มสะสมไม่เพียงพอ (ต้องใช้ 10 แต้ม)', 'danger');
      return;
    }

    state.pointsToRedeem = 10;
    state.discountAmount = 50;
    showToast('แลกส่วนลด 50 บาทเรียบร้อยแล้ว', 'success');
    renderCart();
    memberModal.classList.remove('active');
  });

  const memberViewSearch = document.getElementById('member-search-input');
  if (memberViewSearch) {
    memberViewSearch.addEventListener('input', renderMembersTable);
  }
}

function renderModalMemberList() {
  const container = document.getElementById('modal-member-list');
  const query = document.getElementById('modal-member-search').value.toLowerCase().trim();
  const redemptionBox = document.getElementById('points-redemption-box');

  let list = state.members;
  if (query) {
    list = list.filter(m => m.phone.includes(query) || m.name.toLowerCase().includes(query));
  }

  container.innerHTML = '';

  list.forEach(m => {
    const item = document.createElement('div');
    item.style.cssText = `
      padding: 12px;
      border-radius: var(--radius-md);
      background: rgba(0,0,0,0.3);
      border: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      transition: all 0.2s;
    `;

    item.innerHTML = `
      <div>
        <div style="font-weight: 600;">${m.name} <span style="font-size:0.75rem; color:var(--accent-gold); font-weight:normal;">[${m.tier}]</span></div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">📱 ${m.phone}</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent-gold);">⭐ ${m.points} แต้ม</div>
      </div>
    `;

    item.addEventListener('click', () => {
      sounds.playClick();
      state.selectedMember = m;
      updateCartMemberBar();
      
      if (redemptionBox) {
        redemptionBox.style.display = 'block';
        document.getElementById('selected-member-pts').textContent = m.points;
      }
    });

    container.appendChild(item);
  });
}

function updateCartMemberBar() {
  const avatar = document.getElementById('cart-member-avatar');
  const name = document.getElementById('cart-member-name');
  const points = document.getElementById('cart-member-points');

  if (state.selectedMember) {
    avatar.textContent = '⭐';
    name.textContent = state.selectedMember.name;
    points.textContent = `แต้มสะสม: ${state.selectedMember.points} แต้ม (${state.selectedMember.phone})`;
  } else {
    avatar.textContent = '👤';
    name.textContent = 'ลูกค้าทั่วไป (ไม่ใช้แต้ม)';
    points.textContent = 'สะสมแต้มกดเลือกสมาชิก';
  }
}

function renderMembersTable() {
  const tbody = document.getElementById('members-table-body');
  const query = (document.getElementById('member-search-input')?.value || '').toLowerCase().trim();

  let filtered = state.members;
  if (query) {
    filtered = filtered.filter(m => m.phone.includes(query) || m.name.toLowerCase().includes(query));
  }

  tbody.innerHTML = '';

  filtered.forEach(m => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${m.name}</strong></td>
      <td>${m.phone}</td>
      <td><span style="background: rgba(245,158,11,0.2); color: var(--accent-gold); padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: bold;">${m.tier}</span></td>
      <td style="font-size: 1.1rem; font-weight: bold; color: var(--accent-gold);">⭐ ${m.points}</td>
      <td>${m.joinedDate}</td>
      <td>
        <button class="btn-secondary" style="padding: 4px 10px; font-size: 0.78rem;" onclick="window.selectMemberFromTable('${m.id}')">
          🛒 เลือกขายออเดอร์นี้
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.selectMemberFromTable = (memberId) => {
  const m = state.members.find(mem => mem.id === memberId);
  if (m) {
    state.selectedMember = m;
    updateCartMemberBar();
    showToast(`เลือกสมาชิก ${m.name} เรียบร้อยแล้ว`, 'success');
    document.querySelector('.nav-item[data-view="pos"]').click();
  }
};

// --- Payment & Receipt Processing ---
function setupPaymentSystem() {
  const payCards = document.querySelectorAll('.pay-card');
  const cashBox = document.getElementById('cash-payment-box');
  const promptpayBox = document.getElementById('promptpay-box');
  const cashInput = document.getElementById('cash-received-input');
  const presets = document.querySelectorAll('.cash-preset');
  const changeDisplay = document.getElementById('cash-change-display');
  const confirmBtn = document.getElementById('confirm-payment-btn');
  const finishOrderBtn = document.getElementById('finish-order-btn');
  const printReceiptBtn = document.getElementById('print-receipt-btn');

  payCards.forEach(card => {
    card.addEventListener('click', () => {
      sounds.playClick();
      payCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.selectedPaymentMethod = card.getAttribute('data-method');

      if (state.selectedPaymentMethod === 'cash') {
        cashBox.style.display = 'block';
        promptpayBox.style.display = 'none';
      } else {
        cashBox.style.display = 'none';
        promptpayBox.style.display = 'block';
      }
    });
  });

  const calculateNetTotal = () => {
    const subtotal = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    return Math.max(0, subtotal - state.discountAmount);
  };

  const updateChange = () => {
    const total = calculateNetTotal();
    const received = parseFloat(cashInput.value) || 0;
    const change = Math.max(0, received - total);
    changeDisplay.textContent = `฿${change.toLocaleString()}`;
  };

  cashInput.addEventListener('input', updateChange);

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playClick();
      const type = btn.getAttribute('data-cash');
      const total = calculateNetTotal();

      if (type === 'exact') {
        cashInput.value = total;
      } else {
        cashInput.value = parseFloat(type);
      }
      updateChange();
    });
  });

  confirmBtn.addEventListener('click', () => {
    sounds.playSuccess();
    const netTotal = calculateNetTotal();

    if (state.selectedPaymentMethod === 'cash') {
      const received = parseFloat(cashInput.value) || 0;
      if (received < netTotal) {
        showToast('จำนวนเงินสดรับมาไม่พอชำระยอดสุทธิ', 'danger');
        return;
      }
    }

    processOrderCompletion();
  });

  finishOrderBtn.addEventListener('click', () => {
    sounds.playClick();
    document.getElementById('receipt-modal').classList.remove('active');
    state.cart = [];
    state.selectedMember = null;
    state.pointsToRedeem = 0;
    state.discountAmount = 0;
    updateCartMemberBar();
    renderCart();
    renderProductsGrid();
  });

  printReceiptBtn.addEventListener('click', () => {
    window.print();
  });
}

function openPaymentModal() {
  const modal = document.getElementById('payment-modal');
  const subtotal = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const netTotal = Math.max(0, subtotal - state.discountAmount);

  document.getElementById('pay-total-display').textContent = `฿${netTotal.toLocaleString()}`;
  document.getElementById('cash-received-input').value = netTotal;
  document.getElementById('cash-change-display').textContent = '฿0';

  modal.classList.add('active');
}

function processOrderCompletion() {
  const subtotal = state.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const netTotal = Math.max(0, subtotal - state.discountAmount);
  const pointsEarned = Math.floor(netTotal / 50);

  // 1. Deduct Stock for Bakery items
  state.cart.forEach(cartItem => {
    const prod = state.products.find(p => p.id === cartItem.id);
    if (prod && prod.stock !== null) {
      prod.stock = Math.max(0, prod.stock - cartItem.quantity);
    }
  });
  state.saveProducts();

  // 2. Update Member Loyalty Points
  let memberName = 'ลูกค้าทั่วไป';
  let memberId = null;
  let newTotalPoints = 0;

  if (state.selectedMember) {
    memberId = state.selectedMember.id;
    memberName = state.selectedMember.name;
    const m = state.members.find(mem => mem.id === memberId);
    if (m) {
      m.points = m.points - state.pointsToRedeem + pointsEarned;
      newTotalPoints = m.points;
      state.saveMembers();
    }
  }

  // 3. Create Order Record
  const newOrder = {
    id: 'ORD-' + new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 12),
    timestamp: new Date().toISOString(),
    items: state.cart.map(i => ({
      id: i.id,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      options: i.options
    })),
    subtotal: subtotal,
    discount: state.discountAmount,
    total: netTotal,
    paymentMethod: state.selectedPaymentMethod,
    memberId: memberId,
    memberName: memberName,
    pointsEarned: pointsEarned,
    pointsRedeemed: state.pointsToRedeem,
    cashierName: state.currentUser ? state.currentUser.name : 'Cashier'
  };

  state.orders.unshift(newOrder);
  state.saveOrders();

  // Async sync to Supabase Database
  state.syncOrderToSupabase(newOrder);

  fillReceiptModal(newOrder, newTotalPoints);

  document.getElementById('payment-modal').classList.remove('active');
  document.getElementById('receipt-modal').classList.add('active');

  showToast('ชำระเงินสำเร็จ บันทึกออเดอร์แล้ว!', 'success');
}

function fillReceiptModal(order, totalMemberPoints) {
  document.getElementById('rec-id').textContent = order.id;
  document.getElementById('rec-date').textContent = new Date(order.timestamp).toLocaleString('th-TH');
  document.getElementById('rec-cashier').textContent = order.cashierName;

  const itemsContainer = document.getElementById('rec-items-list');
  itemsContainer.innerHTML = '';

  order.items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'receipt-line';
    row.innerHTML = `
      <span>${item.name} x${item.quantity}</span>
      <span>฿${item.price * item.quantity}</span>
    `;
    itemsContainer.appendChild(row);
  });

  document.getElementById('rec-subtotal').textContent = `฿${order.subtotal}`;

  const discountRow = document.getElementById('rec-discount-row');
  if (order.discount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('rec-discount').textContent = `-฿${order.discount}`;
  } else {
    discountRow.style.display = 'none';
  }

  document.getElementById('rec-total').textContent = `฿${order.total}`;
  document.getElementById('rec-method').textContent = order.paymentMethod.toUpperCase();

  const cashRow = document.getElementById('rec-cash-row');
  const changeRow = document.getElementById('rec-change-row');
  if (order.paymentMethod === 'cash') {
    cashRow.style.display = 'flex';
    changeRow.style.display = 'flex';
    const received = parseFloat(document.getElementById('cash-received-input').value) || order.total;
    document.getElementById('rec-cash').textContent = `฿${received}`;
    document.getElementById('rec-change').textContent = `฿${received - order.total}`;
  } else {
    cashRow.style.display = 'none';
    changeRow.style.display = 'none';
  }

  const memberBox = document.getElementById('rec-member-box');
  if (order.memberId) {
    memberBox.style.display = 'block';
    document.getElementById('rec-member-name').textContent = order.memberName;
    document.getElementById('rec-points-earned').textContent = `+${order.pointsEarned}`;
    document.getElementById('rec-total-points').textContent = totalMemberPoints;
  } else {
    memberBox.style.display = 'none';
  }
}

// --- Bakery Inventory View ---
function setupInventoryView() {
  const addBtn = document.getElementById('add-product-btn');
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');

  addBtn.addEventListener('click', () => {
    sounds.playClick();
    document.getElementById('product-modal-title').textContent = '🥐 เพิ่มรายการเบเกอรี่ / เครื่องดื่มใหม่';
    document.getElementById('prod-edit-id').value = '';
    form.reset();
    modal.classList.add('active');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sounds.playSuccess();

    const editId = document.getElementById('prod-edit-id').value;
    const name = document.getElementById('prod-name').value.trim();
    const nameTh = document.getElementById('prod-nameth').value.trim();
    const category = document.getElementById('prod-category').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const stockVal = document.getElementById('prod-stock').value;
    const stock = stockVal !== '' ? parseInt(stockVal) : null;
    const image = document.getElementById('prod-image').value.trim() || 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80';

    if (editId) {
      const prod = state.products.find(p => p.id === editId);
      if (prod) {
        prod.name = name;
        prod.nameTh = nameTh;
        prod.category = category;
        prod.price = price;
        prod.stock = stock;
        prod.image = image;
      }
      showToast('แก้ไขข้อมูลสินค้าสำเร็จ', 'success');
    } else {
      const newProd = {
        id: 'p' + Date.now(),
        name,
        nameTh,
        category,
        price,
        stock,
        image,
        isCustomizable: category !== 'bakery'
      };
      state.products.push(newProd);
      showToast('เพิ่มรายการสินค้าใหม่สำเร็จ', 'success');
    }

    state.saveProducts();
    modal.classList.remove('active');
    renderInventoryTable();
    renderProductsGrid();
  });
}

function renderInventoryTable() {
  const tbody = document.getElementById('inventory-table-body');
  tbody.innerHTML = '';

  state.products.forEach(p => {
    const tr = document.createElement('tr');

    let stockBadgeHTML = `<span style="color:var(--text-muted)">ไม่จำกัด</span>`;
    let stockStatus = `<span style="color:var(--success)">พร้อมขาย</span>`;

    if (p.stock !== null) {
      stockBadgeHTML = `<strong>${p.stock}</strong> ชิ้น`;
      if (p.stock <= 0) {
        stockStatus = `<span style="color:var(--danger); font-weight:bold;">หมด (Out of Stock)</span>`;
      } else if (p.stock <= 5) {
        stockStatus = `<span style="color:var(--accent-gold); font-weight:bold;">ใกล้หมด (Low Stock)</span>`;
      }
    }

    tr.innerHTML = `
      <td><img src="${p.image}" style="width: 44px; height: 44px; border-radius: 8px; object-fit: cover;"></td>
      <td>
        <strong>${p.nameTh}</strong><br>
        <span style="font-size: 0.8rem; color: var(--text-muted);">${p.name}</span>
      </td>
      <td>${p.category.toUpperCase()}</td>
      <td style="font-weight: bold; color: var(--accent-gold);">฿${p.price}</td>
      <td>${stockBadgeHTML}</td>
      <td>${stockStatus}</td>
      <td>
        <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.78rem;" onclick="window.editProduct('${p.id}')">✏️ แก้ไข</button>
        ${p.stock !== null ? `
          <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.78rem;" onclick="window.adjustStock('${p.id}', 5)">+5 สต็อก</button>
        ` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.editProduct = (id) => {
  const p = state.products.find(prod => prod.id === id);
  if (!p) return;
  sounds.playClick();

  document.getElementById('product-modal-title').textContent = `✏️ แก้ไขสินค้า: ${p.nameTh}`;
  document.getElementById('prod-edit-id').value = p.id;
  document.getElementById('prod-name').value = p.name;
  document.getElementById('prod-nameth').value = p.nameTh;
  document.getElementById('prod-category').value = p.category;
  document.getElementById('prod-price').value = p.price;
  document.getElementById('prod-stock').value = p.stock !== null ? p.stock : '';
  document.getElementById('prod-image').value = p.image;

  document.getElementById('product-modal').classList.add('active');
};

window.adjustStock = (id, amount) => {
  const p = state.products.find(prod => prod.id === id);
  if (p && p.stock !== null) {
    sounds.playClick();
    p.stock += amount;
    state.saveProducts();
    renderInventoryTable();
    renderProductsGrid();
    showToast(`เพิ่มสต็อก ${p.nameTh} +${amount} ชิ้นแล้ว`, 'success');
  }
};

// --- Sales Reports View ---
function setupReportsView() {
  renderReportsView();
}

function renderReportsView() {
  const totalRevenue = state.orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = state.orders.length;
  const totalPointsRedeemed = state.orders.reduce((sum, o) => sum + (o.pointsRedeemed || 0), 0);

  let bakerySum = 0;
  state.orders.forEach(o => {
    o.items.forEach(item => {
      const prod = state.products.find(p => p.id === item.id);
      if (prod && prod.category === 'bakery') {
        bakerySum += (item.price * item.quantity);
      }
    });
  });

  document.getElementById('stat-total-revenue').textContent = `฿${totalRevenue.toLocaleString()}`;
  document.getElementById('stat-total-orders').textContent = `${totalOrdersCount} ออเดอร์`;
  document.getElementById('stat-bakery-sales').textContent = `฿${bakerySum.toLocaleString()}`;
  document.getElementById('stat-points-redeemed').textContent = `${totalPointsRedeemed} แต้ม`;

  const tbody = document.getElementById('orders-table-body');
  tbody.innerHTML = '';

  state.orders.forEach(o => {
    const tr = document.createElement('tr');
    const itemsSummary = o.items.map(i => `${i.name} x${i.quantity}`).join(', ');

    tr.innerHTML = `
      <td><strong style="color:var(--accent-gold);">${o.id}</strong></td>
      <td style="font-size: 0.8rem; color: var(--text-muted);">${new Date(o.timestamp).toLocaleString('th-TH')}</td>
      <td style="font-size: 0.85rem; max-width: 250px;">${itemsSummary}</td>
      <td style="font-weight: bold; color: var(--accent-gold);">฿${o.total}</td>
      <td><span style="background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 6px; font-size: 0.78rem;">${o.paymentMethod.toUpperCase()}</span></td>
      <td style="font-size: 0.85rem;">${o.memberName || 'ทั่วไป'}</td>
      <td style="font-size: 0.85rem;">${o.cashierName}</td>
      <td>
        <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.78rem;" onclick="window.viewReceiptDetail('${o.id}')">🧾 ดูใบเสร็จ</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.viewReceiptDetail = (orderId) => {
  const o = state.orders.find(ord => ord.id === orderId);
  if (o) {
    sounds.playClick();
    fillReceiptModal(o, 0);
    document.getElementById('receipt-modal').classList.add('active');
  }
};
