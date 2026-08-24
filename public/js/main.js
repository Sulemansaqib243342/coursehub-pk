/**
 * main.js — CourseHub PK — GSAP animations, interactions, API calls, WhatsApp, Cart
 */

/* ── GSAP Register ── */
gsap.registerPlugin(ScrollTrigger);

/* ── Loader ── */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (loader) {
    gsap.to(loader, {
      opacity: 0, duration: 0.8, delay: 0.3, ease: 'power2.out',
      onComplete: () => { loader.style.display = 'none'; initAnimations(); }
    });
  } else {
    initAnimations();
  }
});

/* ── Navigation ── */
const header = document.querySelector('.site-header');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const cur = window.scrollY;
  if (cur > 80) header?.classList.add('scrolled');
  else header?.classList.remove('scrolled');
  lastScroll = cur;
});

// Mobile menu
const menuToggle = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
menuToggle?.addEventListener('click', () => {
  menuToggle.classList.toggle('active');
  mobileNav?.classList.toggle('open');
});
mobileNav?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    menuToggle?.classList.remove('active');
    mobileNav?.classList.remove('open');
  });
});

/* ── Smooth Scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── GSAP Animations ── */
function initAnimations() {
  // Hero entrance
  gsap.from('.hero-eyebrow', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' });
  gsap.from('.hero-title', { y: 60, opacity: 0, duration: 1, delay: 0.2, ease: 'power3.out' });
  gsap.from('.hero-subtitle', { y: 40, opacity: 0, duration: 0.9, delay: 0.4, ease: 'power3.out' });
  gsap.from('.hero-actions', { y: 30, opacity: 0, duration: 0.8, delay: 0.6, ease: 'power3.out' });
  gsap.from('.hero-trust', { y: 30, opacity: 0, duration: 0.8, delay: 0.8, ease: 'power3.out' });

  // Floating tiles in hero
  gsap.from('.hero-badge', {
    scale: 0, opacity: 0, duration: 0.7, delay: 1.0,
    stagger: 0.15, ease: 'back.out(1.7)'
  });

  // Stats counter
  gsap.from('.stat-item', {
    scrollTrigger: { trigger: '.stats-section', start: 'top 80%' },
    y: 40, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out'
  });

  // Section headings
  gsap.utils.toArray('.section-heading').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      y: 50, opacity: 0, duration: 0.9, ease: 'power3.out'
    });
  });

  // Course cards are loaded async — animated inside loadCourses() after render

  // Feature cards
  gsap.from('.feature-card', {
    scrollTrigger: { trigger: '.features-section', start: 'top 80%' },
    scale: 0.85, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(1.3)'
  });

  // Step items
  gsap.from('.step-item', {
    scrollTrigger: { trigger: '.steps-section', start: 'top 80%' },
    x: -60, opacity: 0, duration: 0.8, stagger: 0.2, ease: 'power3.out'
  });

  // Review cards
  gsap.from('.review-card', {
    scrollTrigger: { trigger: '.reviews-section', start: 'top 80%' },
    y: 50, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out'
  });

  // FAQ items
  gsap.from('.faq-item', {
    scrollTrigger: { trigger: '.faq-section', start: 'top 85%' },
    y: 30, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out'
  });

  // Animate number counters
  animateCounters();
}

/* 🚀 Counter Animations 🚀 */
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-count')) || 0;
    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      onEnter: () => {
        let obj = { val: 0 };
        gsap.to(obj, {
          val: target, 
          duration: 2, 
          ease: 'power2.out',
          onUpdate: () => {
            counter.textContent = Math.round(obj.val).toLocaleString();
          }
        });
      },
      once: true
    });
  });
}

/* ── VanillaTilt on Cards ── */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 12,
      speed: 400,
      glare: true,
      'max-glare': 0.25,
      perspective: 1000,
    });
  }
});

/* ── FAQ Accordion ── */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');

    // Close all
    document.querySelectorAll('.faq-item.open').forEach(openItem => {
      openItem.classList.remove('open');
      gsap.to(openItem.querySelector('.faq-answer'), { height: 0, duration: 0.3, ease: 'power2.in' });
    });

    // Open clicked
    if (!isOpen) {
      item.classList.add('open');
      gsap.set(answer, { height: 'auto' });
      gsap.from(answer, { height: 0, duration: 0.4, ease: 'power2.out' });
    }
  });
});

/* ── Cart State ── */
let cart = [];
let loadedCoursesList = [];

/* ── Toggle Cart Sidebar ── */
const cartFloat = document.getElementById('cart-float');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartCloseBtn = document.getElementById('cart-close-btn');

function toggleCart(isOpen) {
  if (isOpen === undefined) {
    isOpen = !cartDrawer.classList.contains('open');
  }
  if (isOpen) {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  } else {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }
}

cartFloat?.addEventListener('click', () => toggleCart(true));
cartCloseBtn?.addEventListener('click', () => toggleCart(false));
cartOverlay?.addEventListener('click', () => toggleCart(false));

function initCart() {
  const savedCart = localStorage.getItem('coursehub_cart');
  if (savedCart) {
    try {
      cart = JSON.parse(savedCart);
    } catch (_) {
      cart = [];
    }
  }
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('coursehub_cart', JSON.stringify(cart));
}

window.addToCart = function(courseId) {
  const course = loadedCoursesList.find(c => c.id === courseId);
  if (!course) return;

  const exists = cart.find(item => item.id === courseId);
  if (exists) {
    showToast(`${course.name} is already in your cart.`, 'info');
    toggleCart(true);
    return;
  }

  cart.push(course);
  saveCart();
  updateCartUI();
  showToast(`Added ${course.name} to cart! 🛒`, 'success');
  toggleCart(true);
};

window.removeFromCart = function(courseId) {
  cart = cart.filter(item => item.id !== courseId);
  saveCart();
  updateCartUI();
};

function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  const container = document.getElementById('cart-items-container');
  const totalPriceEl = document.getElementById('cart-total-price');
  const checkoutBtn = document.getElementById('cart-checkout-btn');

  if (badge) {
    if (cart.length > 0) {
      badge.textContent = cart.length;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  if (container) {
    if (cart.length === 0) {
      container.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
      container.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-info">
            <span class="cart-item-title">${item.name}</span>
            <span class="cart-item-price">PKR ${item.price_pkr.toLocaleString()}</span>
          </div>
          <button onclick="removeFromCart('${item.id}')" class="cart-item-remove" aria-label="Remove item">✕</button>
        </div>
      `).join('');
    }
  }

  const total = cart.reduce((sum, item) => sum + item.price_pkr, 0);
  if (totalPriceEl) {
    totalPriceEl.textContent = `PKR ${total.toLocaleString()}`;
  }

  if (checkoutBtn) {
    if (cart.length === 0) {
      checkoutBtn.style.pointerEvents = 'none';
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.href = '#';
    } else {
      checkoutBtn.style.pointerEvents = 'auto';
      checkoutBtn.style.opacity = '1';
      const itemsList = cart.map((item, idx) => `${idx + 1}. ${item.name} (PKR ${item.price_pkr.toLocaleString()})`).join('\n');
      const checkoutMsg = encodeURIComponent(`Hi! I want to order the following items from my cart:\n\n${itemsList}\n\nTotal Price: PKR ${total.toLocaleString()}\n\nPlease guide me on the next steps.`);
      checkoutBtn.href = `https://wa.me/923707162776?text=${checkoutMsg}`;
    }
  }
}

/* ── Load Courses from Static JSON ── */
async function loadCourses() {
  const grid = document.getElementById('courses-grid');
  if (!grid) return;

  try {
    const res = await fetch('/data/courses.json');
    const courses = await res.json();

    loadedCoursesList = courses;

    // Clear loading spinner
    grid.innerHTML = '';

    // Inject cards
    courses.forEach(course => {
      grid.insertAdjacentHTML('beforeend', buildCourseCard(course));
    });

    // Re-init tilt on new cards
    if (typeof VanillaTilt !== 'undefined') {
      VanillaTilt.init(grid.querySelectorAll('[data-tilt]'), {
        max: 12, speed: 400, glare: true, 'max-glare': 0.25
      });
    }

    // Animate cards AFTER they exist in the DOM — use fromTo so they always end visible
    const cards = grid.querySelectorAll('.course-card');
    gsap.fromTo(cards,
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: 'power3.out', clearProps: 'all' }
    );

  } catch (err) {
    grid.innerHTML = `<p class="error-msg">Failed to load plans. Please refresh the page.</p>`;
    console.error('loadCourses error:', err);
  }
}

function buildCourseCard(c) {
  const badgeClass = c.badge_color || 'blue';
  const popularRibbon = c.popular ? `<div class="popular-ribbon">🔥 Most Popular</div>` : '';
  const features = c.features.map(f => {
    if (f.startsWith("Activation:") || f.startsWith("Delivery:") || f.startsWith("Plan Duration:")) {
      const parts = f.split(":");
      return `<li><span class="check-icon">✓</span><strong>${parts[0]}:</strong> ${parts[1]}</li>`;
    }
    return `<li><span class="check-icon">✓</span>${f}</li>`;
  }).join('');
  const waMsg = encodeURIComponent(`Hi! I want to order ${c.name}. Price: PKR ${c.price_pkr.toLocaleString()}. Please guide me on activation.`);

  return `
  <article class="course-card ${c.popular ? 'popular' : ''}" data-tilt data-tilt-max="10">
    ${popularRibbon}
    <div class="card-badge badge-${badgeClass}">${c.badge}</div>
    <div class="card-header">
      <div class="course-icon">🎓</div>
      <div>
        <h3 class="course-name">${c.name}</h3>
        <span class="course-category">${c.category}</span>
      </div>
    </div>
    <p class="course-desc">${c.description}</p>
    <div class="price-block">
      <div class="price-main">
        <span class="currency">PKR</span>
        <span class="amount">${c.price_pkr.toLocaleString()}</span>
      </div>
      <div class="price-original">
        <span class="original-price">PKR ${c.original_price_pkr.toLocaleString()}</span>
        <span class="discount-tag">${c.discount_percent}% OFF</span>
      </div>
    </div>
    <ul class="features-list">${features}</ul>
    <div class="card-actions">
      <button onclick="addToCart('${c.id}')" class="btn-add-cart" aria-label="Add to cart">
        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
        Add to Cart
      </button>
      <a href="https://wa.me/923707162776?text=${waMsg}" target="_blank" rel="noopener" class="btn-order">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.112 1.524 5.842L.057 23.97l6.305-1.65A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.88 0-3.634-.49-5.16-1.348l-.37-.22-3.738.979.997-3.648-.242-.376A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
        Order Now
      </a>
    </div>
  </article>`;
}

/* ── Order Form Submission ── */
const orderForm = document.getElementById('order-form');
orderForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = orderForm.querySelector('[type="submit"]');
  const originalText = btn.innerHTML;
  btn.innerHTML = '<span class="spinner"></span> Processing...';
  btn.disabled = true;

  const formData = {
    name: document.getElementById('order-name').value.trim(),
    phone: document.getElementById('order-phone').value.trim(),
    course_id: document.getElementById('order-course').value,
    course_name: document.getElementById('order-course').options[document.getElementById('order-course').selectedIndex]?.text,
    message: document.getElementById('order-message')?.value.trim() || '',
  };

  // Find price from static file
  try {
    const res = await fetch('/data/courses.json');
    const courses = await res.json();
    const course = courses.find(c => c.id === formData.course_id);
    if (course) {
      formData.price_pkr = course.price_pkr;
      formData.duration = course.duration;
    }
  } catch (_) {}

  try {
    // Generate WhatsApp Message directly
    const text = `New Order!%0A` +
                 `Name: ${formData.name}%0A` +
                 `Phone: ${formData.phone}%0A` +
                 `Course: ${formData.course_name}%0A` +
                 `Price: PKR ${formData.price_pkr || 'N/A'}%0A` +
                 `Duration: ${formData.duration || 'N/A'}%0A` +
                 `Message: ${formData.message}`;
    
    const whatsappLink = `https://wa.me/923707162776?text=${text}`;

    showToast('Order submitted! 🚀 Opening WhatsApp for confirmation...', 'success');
    orderForm.reset();

    // Open WhatsApp
    setTimeout(() => {
      window.open(whatsappLink, '_blank');
    }, 800);
  } catch (err) {
    showToast('Something went wrong. Please try again.', 'error');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
});

/* ── Contact Form Submission ── */
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = contactForm.querySelector('[type="submit"]');
  const originalText = btn.innerHTML;
  btn.innerHTML = '<span class="spinner"></span> Sending...';
  btn.disabled = true;

  const formData = {
    name: document.getElementById('contact-name').value.trim(),
    email: document.getElementById('contact-email').value.trim(),
    subject: document.getElementById('contact-subject').value.trim(),
    message: document.getElementById('contact-message').value.trim(),
  };

  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'form-name': 'contact',
        ...formData
      }).toString()
    });

    if (res.ok) {
      showToast('Message sent successfully! 🚀', 'success');
      contactForm.reset();
    } else {
      showToast('Error sending message. Please try again.', 'error');
    }
  } catch (err) {
    showToast('Failed to connect to the server.', 'error');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
});

/* ── Toast Notifications ── */
function showToast(msg, type = 'info') {
  const existing = document.querySelectorAll('.toast');
  existing.forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${msg}</span><button onclick="this.parentElement.remove()">×</button>`;
  document.body.appendChild(toast);

  gsap.fromTo(toast, { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
  setTimeout(() => {
    gsap.to(toast, { x: 100, opacity: 0, duration: 0.3, onComplete: () => toast.remove() });
  }, 6000);
}

/* ── WhatsApp Float Button pulse ── */
const waFloat = document.getElementById('wa-float');
if (waFloat) {
  gsap.to(waFloat, {
    scale: 1.08, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut'
  });
}

/* ── Populate Order Form Select ── */
async function populateOrderSelect() {
  const select = document.getElementById('order-course');
  if (!select) return;
  try {
    const res = await fetch('/data/courses.json');
    const courses = await res.json();
    courses.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.name} — PKR ${c.price_pkr.toLocaleString()}`;
      select.appendChild(opt);
    });
  } catch (_) {}
}

/* ── Hero Parallax on Scroll ── */
window.addEventListener('scroll', () => {
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    const offset = window.scrollY * 0.25;
    heroVisual.style.transform = `translateY(${offset}px)`;
  }
});

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  loadCourses().then(() => {
    initCart();
  });
  populateOrderSelect();
});
