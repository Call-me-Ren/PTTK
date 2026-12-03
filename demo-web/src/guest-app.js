/**
 * guest-app.js — Điểm khởi chạy Website Đặt phòng cho Khách hàng (demo-web/index.html).
 * - Giao diện Web khách sạn thực thụ: Topbar sạch đẹp (Logo SGU Hotel, 2 tab Tìm & Đặt phòng | Đơn đặt phòng của tôi,
 *   Đăng nhập / Đăng ký, link nhỏ Cổng Nhân viên (/admin)).
 * - Không chứa Sidebar nhân viên, không chứa Đồng hồ mô phỏng hay nút Reset của Admin.
 * - Dùng chung SQLite Backend (/api/*) và Domain Engine (src/domain/*) với Trang Quản lý (/admin).
 */

import { localStore } from './store/LocalStore.js';
import {
  extractIsoDate,
  formatDateTime as normalizeIsoDateTime,
} from './domain/DomainUtils.js';
import { getCurrentCustomer } from './domain/AuthService.js';
import * as UiUtils from './ui/UiUtils.js';
import {
  openCustomerAuthModal,
  performCustomerLogout,
  renderHeaderAuthControls,
} from './ui/AuthModal.js';
import * as screen1 from './ui/screens/screen1.js';
import * as myBookings from './ui/guest/myBookings.js';

export const DEFAULT_GUEST_NOW = '2026-12-02T14:35:00';
const CLOCK_STORAGE_KEY = 'hotel_pms_demo_clock_v1';

export const GUEST_TABS = Object.freeze([
  { id: 'book', label: 'Tìm & Đặt phòng', module: screen1 },
  { id: 'my-bookings', label: 'Đơn đặt phòng của tôi', module: myBookings },
]);

const TAB_MAP = new Map(GUEST_TABS.map((t) => [t.id, t]));

/**
 * Phân giải mã tab hợp lệ ('book' | 'my-bookings') từ location.hash.
 * @param {string} hash
 * @returns {'book' | 'my-bookings'}
 */
export function parseGuestTabFromHash(hash) {
  const cleaned = String(hash || '')
    .split('?')[0]
    .replace(/^#\/?/, '')
    .trim();
  if (cleaned === 'my-bookings' || cleaned === 'screen-2') {
    return 'my-bookings';
  }
  return 'book';
}

function loadCurrentNow() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(CLOCK_STORAGE_KEY);
      if (saved) {
        return normalizeIsoDateTime(saved);
      }
    }
  } catch {
    // Fallback mặc định nếu localStorage bị chặn
  }
  return DEFAULT_GUEST_NOW;
}

export function bootstrapGuestApp() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  let appState = localStore.load();
  let activeTabId = parseGuestTabFromHash(window.location.hash);
  let routeParams = {};
  let preserveRouteParamsOnHashChange = false;

  const guestOutlet = document.getElementById('guest-outlet');
  const heroSection = document.getElementById('guest-hero-section');
  const navContainer = document.getElementById('guest-topbar-nav');
  const authControlsEl = document.getElementById('header-auth-controls');
  const myBookingsBadgeEl = document.getElementById('guest-my-bookings-count');

  function updateMyBookingsBadge() {
    if (!myBookingsBadgeEl) return;
    const current = getCurrentCustomer(appState);
    if (!current) {
      myBookingsBadgeEl.hidden = true;
      myBookingsBadgeEl.textContent = '';
      return;
    }
    const count = myBookings.findBookingsForCustomer(appState, current).length;
    if (count > 0) {
      myBookingsBadgeEl.hidden = false;
      myBookingsBadgeEl.textContent = String(count);
    } else {
      myBookingsBadgeEl.hidden = true;
      myBookingsBadgeEl.textContent = '';
    }
  }

  function updateHeaderAuthControls() {
    renderHeaderAuthControls(authControlsEl, appState, UiUtils);
    updateMyBookingsBadge();
  }

  function updateActiveTabNav() {
    if (navContainer) {
      navContainer.querySelectorAll('[data-guest-tab]').forEach((link) => {
        const tabId = link.getAttribute('data-guest-tab');
        const isActive = tabId === activeTabId;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    if (heroSection) {
      heroSection.hidden = activeTabId !== 'book';
    }

    const tabMeta = TAB_MAP.get(activeTabId);
    if (tabMeta) {
      document.title = `${tabMeta.label} — SGU Hotel`;
    }
  }

  function syncStateToBackendAsync(nextState) {
    if (!localStore.isBackendMode()) return;
    localStore
      .syncToBackend(nextState)
      .then((savedState) => {
        appState = savedState;
        updateHeaderAuthControls();
      })
      .catch(async (err) => {
        UiUtils.showToast(err.message, 'error', {
          title: 'Lỗi đồng bộ dữ liệu đặt phòng',
        });
        try {
          appState = await localStore.loadFromBackend();
          updateHeaderAuthControls();
          renderActiveTab();
        } catch {
          // Bỏ qua nếu mất kết nối tạm thời
        }
      });
  }

  const backendReadyPromise = (async () => {
    const probe = await localStore.detectBackend({ timeoutMs: 600 });
    if (!probe.available) {
      localStore.setBackendMode(false);
      return false;
    }
    try {
      const remoteState = await localStore.loadFromBackend();
      appState = remoteState;
      updateHeaderAuthControls();
      renderActiveTab();
      return true;
    } catch {
      localStore.setBackendMode(false);
      return false;
    }
  })();

  const ctx = {
    appMode: 'guest',
    localStore,
    ui: UiUtils,
    whenReady() {
      return backendReadyPromise;
    },
    whenSynced() {
      return localStore.waitForPendingSync();
    },
    getState() {
      return appState;
    },
    getCurrentCustomer() {
      return getCurrentCustomer(appState);
    },
    openAuthModal(mode = 'login') {
      openCustomerAuthModal({
        initialMode: mode,
        localStore,
        ui: UiUtils,
        getNow: () => loadCurrentNow(),
        onAfterAuth(nextState) {
          appState = nextState;
          updateHeaderAuthControls();
          renderActiveTab();
        },
      });
    },
    logoutCustomer() {
      return performCustomerLogout({
        localStore,
        ui: UiUtils,
        onAfterLogout(nextState) {
          appState = nextState;
          updateHeaderAuthControls();
          renderActiveTab();
        },
      });
    },
    commit(mutator, { rerender = true } = {}) {
      const { state, result } = localStore.update(mutator);
      appState = state;
      updateHeaderAuthControls();
      if (rerender) {
        renderActiveTab();
      }
      syncStateToBackendAsync(state);
      return result;
    },
    replaceState(nextState, { rerender = true } = {}) {
      appState = localStore.save(nextState);
      updateHeaderAuthControls();
      if (rerender) {
        renderActiveTab();
      }
      syncStateToBackendAsync(appState);
      return appState;
    },
    getNow() {
      return loadCurrentNow();
    },
    getNowDate() {
      return extractIsoDate(loadCurrentNow());
    },
    navigate(target, params = {}) {
      const mappedId = parseGuestTabFromHash(`#${target}`);
      routeParams = params && typeof params === 'object' ? { ...params } : {};
      if (parseGuestTabFromHash(window.location.hash) !== mappedId) {
        preserveRouteParamsOnHashChange = true;
        window.location.hash = `#${mappedId}`;
      } else {
        activeTabId = mappedId;
        updateActiveTabNav();
        renderActiveTab();
      }
      if (mappedId === 'my-bookings' && localStore.isBackendMode()) {
        ctx.refresh();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    getRouteParams() {
      return { ...routeParams };
    },
    refresh() {
      appState = localStore.load();
      updateHeaderAuthControls();
      renderActiveTab();
      if (localStore.isBackendMode()) {
        localStore
          .waitForPendingSync()
          .then(() => localStore.loadFromBackend())
          .then((freshState) => {
            appState = freshState;
            updateHeaderAuthControls();
            renderActiveTab();
          })
          .catch(() => {});
      }
    },
  };

  function renderActiveTab() {
    if (!guestOutlet) return;
    const entry = TAB_MAP.get(activeTabId) || GUEST_TABS[0];
    guestOutlet.innerHTML = '';

    try {
      entry.module.render(guestOutlet, ctx);
    } catch (err) {
      UiUtils.renderErrorBanner(guestOutlet, err, {
        title: `Lỗi hiển thị mục ${entry.label}`,
      });
    }
  }

  function handleHashChange() {
    const nextTabId = parseGuestTabFromHash(window.location.hash);
    if (nextTabId !== activeTabId && !preserveRouteParamsOnHashChange) {
      routeParams = {};
    }
    preserveRouteParamsOnHashChange = false;
    activeTabId = nextTabId;
    updateActiveTabNav();
    renderActiveTab();
    if (activeTabId === 'my-bookings' && localStore.isBackendMode()) {
      ctx.refresh();
    }
  }

  if (authControlsEl) {
    authControlsEl.addEventListener('click', (ev) => {
      const target = ev.target.closest('button');
      if (!target) return;
      if (target.id === 'btn-open-login') {
        ctx.openAuthModal('login');
      } else if (target.id === 'btn-open-register') {
        ctx.openAuthModal('register');
      } else if (target.id === 'btn-customer-logout') {
        ctx.logoutCustomer();
      }
    });
  }

  if (navContainer) {
    navContainer.addEventListener('click', (ev) => {
      const link = ev.target.closest('[data-guest-tab]');
      if (!link) return;
      routeParams = {};
    });
  }

  window.addEventListener('hashchange', handleHashChange);

  if (!window.location.hash) {
    window.history.replaceState(null, '', '#book');
    activeTabId = 'book';
  }

  updateHeaderAuthControls();
  updateActiveTabNav();
  renderActiveTab();

  window.__SGU_GUEST_PORTAL__ = ctx;
  return ctx;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapGuestApp);
  } else {
    bootstrapGuestApp();
  }
}
