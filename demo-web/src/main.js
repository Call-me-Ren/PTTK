/**
 * main.js — Điểm khởi chạy ứng dụng SPA Web Demo (TASK-41).
 * - Khởi tạo LocalStore & Đồng hồ mô phỏng thời gian kiểm thử
 * - Đăng ký 8 màn hình nghiệp vụ (src/ui/screens/screen1..8.js)
 * - Quản lý điều hướng qua window.location.hash (#screen-1 .. #screen-8)
 * - Cập nhật trạng thái LocalStore, bảng chú giải 5 màu trạng thái phòng & nút Reset Dữ liệu Mẫu
 */

import { localStore } from './store/LocalStore.js';
import { DateRange } from './domain/DateRange.js';
import {
  addMinutes,
  extractIsoDate,
  formatDateTime as normalizeIsoDateTime,
} from './domain/DomainUtils.js';
import { RoomStatus } from './domain/SeedData.js';
import {
  getCurrentCustomer,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from './domain/AuthService.js';
import * as UiUtils from './ui/UiUtils.js';

import * as screen1 from './ui/screens/screen1.js';
import * as screen2 from './ui/screens/screen2.js';
import * as screen3 from './ui/screens/screen3.js';
import * as screen4 from './ui/screens/screen4.js';
import * as screen5 from './ui/screens/screen5.js';
import * as screen6 from './ui/screens/screen6.js';
import * as screen7 from './ui/screens/screen7.js';
import * as screen8 from './ui/screens/screen8.js';

export const DEFAULT_SIMULATED_NOW = '2026-12-02T14:35:00';
const CLOCK_STORAGE_KEY = 'hotel_pms_demo_clock_v1';

export const SCREEN_REGISTRY = Object.freeze([
  { id: 'screen-1', module: screen1 },
  { id: 'screen-2', module: screen2 },
  { id: 'screen-3', module: screen3 },
  { id: 'screen-4', module: screen4 },
  { id: 'screen-5', module: screen5 },
  { id: 'screen-6', module: screen6 },
  { id: 'screen-7', module: screen7 },
  { id: 'screen-8', module: screen8 },
]);

const SCREEN_MAP = new Map(SCREEN_REGISTRY.map((entry) => [entry.id, entry]));

/**
 * Phân tích mã màn hình hợp lệ ('screen-1'..'screen-8') từ chuỗi location.hash.
 * @param {string} hash
 * @returns {string}
 */
export function parseScreenIdFromHash(hash) {
  const cleaned = String(hash || '')
    .split('?')[0]
    .replace(/^#\/?/, '')
    .trim();
  return SCREEN_MAP.has(cleaned) ? cleaned : 'screen-1';
}

function loadSimulatedNow() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(CLOCK_STORAGE_KEY);
      if (saved) {
        return normalizeIsoDateTime(saved);
      }
    }
  } catch {
    // Fallback sang mặc định nếu localStorage bị chặn
  }
  return DEFAULT_SIMULATED_NOW;
}

function persistSimulatedNow(isoStr) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CLOCK_STORAGE_KEY, isoStr);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

export function bootstrapApp() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  let appState = localStore.load();
  let simulatedNow = loadSimulatedNow();
  let activeScreenId = parseScreenIdFromHash(window.location.hash);
  let routeParams = {};
  let preserveRouteParamsOnHashChange = false;

  const screenOutlet = document.getElementById('screen-outlet');
  const navContainer = document.getElementById('sidebar-nav');
  const legendContainer = document.getElementById('sidebar-room-legend');
  const headerSubtitle = document.getElementById('header-screen-subtitle');
  const storageBadge = document.getElementById('storage-status-badge');
  const authControlsEl = document.getElementById('header-auth-controls');
  const clockInput = document.getElementById('sim-clock-input');
  const clockPresetSelect = document.getElementById('sim-clock-preset');
  const btnPlus16m = document.getElementById('btn-clock-plus-16m');
  const btnResetSeed = document.getElementById('btn-reset-seed');
  const sidebarEl = document.getElementById('app-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');

  function closeMobileSidebar() {
    if (sidebarEl) sidebarEl.classList.remove('is-open');
    if (sidebarBackdrop) sidebarBackdrop.classList.remove('is-open');
  }

  function openMobileSidebar() {
    if (sidebarEl) sidebarEl.classList.add('is-open');
    if (sidebarBackdrop) sidebarBackdrop.classList.add('is-open');
  }

  function syncClockControls() {
    if (clockInput) {
      clockInput.value = simulatedNow.slice(0, 16);
    }
  }

  function updateStorageIndicator() {
    if (!storageBadge) return;
    const mode = localStore.getStorageMode();
    const isSqlite = mode === 'sqlite';
    const isLocal = mode === 'localStorage';
    const roomCount = Array.isArray(appState.rooms) ? appState.rooms.length : 0;
    const bookingCount = Array.isArray(appState.bookings) ? appState.bookings.length : 0;

    storageBadge.classList.toggle('is-local', isSqlite || isLocal);
    storageBadge.classList.toggle('is-memory', !isSqlite && !isLocal);
    storageBadge.title = isSqlite
      ? 'Đang kết nối SQLite Backend thật (node:sqlite • 16 bảng 3NF)'
      : isLocal
        ? `Đang lưu bền vững trong LocalStorage (${localStore.storageKey})`
        : 'LocalStorage không khả dụng — đang dùng bộ nhớ tạm (Memory Fallback)';
    const modeLabel = isSqlite ? 'SQLite Backend' : isLocal ? 'LocalStorage' : 'Bộ nhớ tạm';
    storageBadge.innerHTML = `
      <span class="storage-dot" aria-hidden="true"></span>
      <span>${modeLabel} • ${roomCount}P/${bookingCount}Đ</span>
    `;
  }

  function updateSidebarRoomLegend() {
    if (!legendContainer) return;
    const rooms = Array.isArray(appState.rooms) ? appState.rooms : [];
    const orderedStatuses = [
      RoomStatus.TRONG_SACH,
      RoomStatus.CO_KHACH,
      RoomStatus.TRONG_BAN,
      RoomStatus.DANG_DON,
      RoomStatus.BAO_TRI,
    ];

    legendContainer.innerHTML = orderedStatuses
      .map((statusKey) => {
        const meta = UiUtils.ROOM_STATUS_META[statusKey];
        const count = rooms.filter((r) => r.status === statusKey).length;
        return `
          <div class="room-legend-item" title="${UiUtils.escapeHtml(meta.label)}: ${count} phòng">
            <span class="room-legend-left">
              <span class="status-dot ${UiUtils.escapeHtml(meta.dotClass)}" aria-hidden="true"></span>
              <span>${UiUtils.escapeHtml(meta.label)}</span>
            </span>
            <span class="room-legend-count">${count}</span>
          </div>
        `;
      })
      .join('');
  }

  function updateActiveNav() {
    if (!navContainer) return;
    navContainer.querySelectorAll('.nav-item').forEach((link) => {
      const targetId = link.getAttribute('data-screen');
      const isActive = targetId === activeScreenId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const entry = SCREEN_MAP.get(activeScreenId);
    const meta = entry?.module?.meta;
    if (headerSubtitle && meta) {
      headerSubtitle.innerHTML = `
        <span class="subtitle-screen">Màn hình ${UiUtils.escapeHtml(meta.numberLabel)}/08</span>
        <span class="subtitle-sep" aria-hidden="true">&bull;</span>
        <span class="subtitle-clock">Giờ kiểm thử: <strong class="mono">${UiUtils.escapeHtml(UiUtils.formatDateTime(simulatedNow))}</strong></span>
      `;
    }
    if (meta) {
      document.title = `${meta.navTitle} — SGU Hotel PMS`;
    }
  }

  function syncStateToBackendAsync(nextState) {
    if (!localStore.isBackendMode()) return;
    localStore
      .syncToBackend(nextState)
      .then((savedState) => {
        appState = savedState;
        updateStorageIndicator();
        updateSidebarRoomLegend();
        updateHeaderAuthControls();
      })
      .catch(async (err) => {
        UiUtils.showToast(err.message, 'error', {
          title: 'Lỗi đồng bộ SQLite Backend',
        });
        try {
          appState = await localStore.loadFromBackend();
          updateStorageIndicator();
          updateSidebarRoomLegend();
          updateHeaderAuthControls();
          renderActiveScreen();
        } catch {
          // Bỏ qua nếu mất kết nối tạm thời
        }
      });
  }

  function updateHeaderAuthControls() {
    if (!authControlsEl) return;
    const current = getCurrentCustomer(appState);
    if (current) {
      const displayName = current.guest?.fullName || current.account.email;
      const tooltip = `${displayName} (${current.account.email} • ${current.account.phone})`;
      authControlsEl.innerHTML = `
        <span class="auth-user-badge" title="${UiUtils.escapeHtml(tooltip)}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span class="auth-user-badge-text">Xin chào, <strong>${UiUtils.escapeHtml(displayName)}</strong></span>
        </span>
        <button type="button" id="btn-customer-logout" class="btn btn-outline btn-xs">Đăng xuất</button>
      `;
      return;
    }

    authControlsEl.innerHTML = `
      <button type="button" id="btn-open-login" class="btn btn-outline btn-xs">Đăng nhập</button>
      <button type="button" id="btn-open-register" class="btn btn-primary btn-xs">Đăng ký</button>
    `;
  }

  async function performLogout() {
    if (localStore.isBackendMode()) {
      try {
        const { state } = await localStore.authBackend('/api/auth/logout', {});
        appState = state;
      } catch (err) {
        UiUtils.showToast(err.message, 'error', { title: 'Lỗi đăng xuất' });
        return;
      }
    } else {
      const { state } = localStore.update((draft) => logoutCustomer(draft));
      appState = state;
    }

    updateStorageIndicator();
    updateSidebarRoomLegend();
    updateHeaderAuthControls();
    renderActiveScreen();
    UiUtils.showToast('Bạn đã đăng xuất tài khoản khách hàng.', 'info', {
      title: 'Đăng xuất thành công',
    });
  }

  function openAuthModal(initialMode = 'login') {
    let activeTab = initialMode === 'register' ? 'register' : 'login';

    const formDraft = {
      login: { identifier: '', password: '' },
      register: {
        fullName: '',
        phone: '',
        email: '',
        password: '',
        idType: 'CCCD',
        idNumber: '',
        nationality: 'Việt Nam',
      },
    };

    const renderBodyHtml = () => {
      const isLogin = activeTab === 'login';
      const tabsHtml = `
        <div class="auth-modal-tabs" role="tablist">
          <button type="button" class="auth-tab-btn ${isLogin ? 'is-active' : ''}" data-auth-tab="login" role="tab" aria-selected="${isLogin}">
            Đăng nhập
          </button>
          <button type="button" class="auth-tab-btn ${!isLogin ? 'is-active' : ''}" data-auth-tab="register" role="tab" aria-selected="${!isLogin}">
            Đăng ký tài khoản mới
          </button>
        </div>
        <div id="auth-modal-error-banner" hidden></div>
      `;

      if (isLogin) {
        return `
          ${tabsHtml}
          <form id="auth-login-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="auth-login-identifier">Email hoặc Số điện thoại <span class="required-mark">*</span></label>
              <input
                type="text"
                id="auth-login-identifier"
                class="form-control"
                data-field="identifier"
                placeholder="VD: minh.nguyen@example.com hoặc 0901234567"
                value="${UiUtils.escapeHtml(formDraft.login.identifier)}"
                autocomplete="username"
              >
              <div class="field-error" data-field-error="identifier"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="auth-login-password">Mật khẩu <span class="required-mark">*</span></label>
              <input
                type="password"
                id="auth-login-password"
                class="form-control"
                data-field="password"
                placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                value="${UiUtils.escapeHtml(formDraft.login.password)}"
                autocomplete="current-password"
              >
              <div class="field-error" data-field-error="password"></div>
            </div>

            <div class="auth-demo-box">
              <div class="auth-demo-box-header">
                <span><strong>Tài khoản khách mẫu để kiểm thử nhanh:</strong></span>
                <button type="button" id="btn-fill-demo-account" class="btn btn-outline btn-xs">
                  Điền nhanh TK mẫu (minh.nguyen@example.com)
                </button>
              </div>
              <div class="auth-demo-hint">
                TK 1: <span class="mono">minh.nguyen@example.com</span> / <span class="mono">123456</span> (G-01) &bull;
                TK 2: <span class="mono">lan.tran@example.com</span> / <span class="mono">123456</span> (G-02)
              </div>
            </div>
          </form>
        `;
      }

      return `
        ${tabsHtml}
        <form id="auth-register-form" class="form-grid" novalidate>
          <div class="form-group">
            <label class="form-label" for="auth-reg-fullname">Họ và tên <span class="required-mark">*</span></label>
            <input
              type="text"
              id="auth-reg-fullname"
              class="form-control"
              data-field="fullName"
              placeholder="VD: Nguyễn Minh Khôi"
              value="${UiUtils.escapeHtml(formDraft.register.fullName)}"
            >
            <div class="field-error" data-field-error="fullName"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-reg-phone">Số điện thoại (&ge; 9 số) <span class="required-mark">*</span></label>
            <input
              type="tel"
              id="auth-reg-phone"
              class="form-control"
              data-field="phone"
              placeholder="VD: 0909112233"
              value="${UiUtils.escapeHtml(formDraft.register.phone)}"
            >
            <div class="field-error" data-field-error="phone"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-reg-email">Email <span class="required-mark">*</span></label>
            <input
              type="email"
              id="auth-reg-email"
              class="form-control"
              data-field="email"
              placeholder="VD: khoi.nguyen@example.com"
              value="${UiUtils.escapeHtml(formDraft.register.email)}"
            >
            <div class="field-error" data-field-error="email"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-reg-password">Mật khẩu (&ge; 6 ký tự) <span class="required-mark">*</span></label>
            <input
              type="password"
              id="auth-reg-password"
              class="form-control"
              data-field="password"
              placeholder="Tối thiểu 6 ký tự"
              value="${UiUtils.escapeHtml(formDraft.register.password)}"
              autocomplete="new-password"
            >
            <div class="field-error" data-field-error="password"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-reg-idtype">Loại giấy tờ</label>
            <select id="auth-reg-idtype" class="form-select" data-field="idType">
              <option value="CCCD" ${formDraft.register.idType === 'CCCD' ? 'selected' : ''}>CCCD (12 số)</option>
              <option value="PASSPORT" ${formDraft.register.idType === 'PASSPORT' ? 'selected' : ''}>Hộ chiếu (Passport)</option>
            </select>
            <div class="field-error" data-field-error="idType"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-reg-idnumber">Số CCCD / Hộ chiếu</label>
            <input
              type="text"
              id="auth-reg-idnumber"
              class="form-control"
              data-field="idNumber"
              placeholder="Không bắt buộc ngay (VD: 079201001122)"
              value="${UiUtils.escapeHtml(formDraft.register.idNumber)}"
            >
            <div class="field-error" data-field-error="idNumber"></div>
          </div>

          <div class="form-group is-full">
            <label class="form-label" for="auth-reg-nationality">Quốc tịch</label>
            <input
              type="text"
              id="auth-reg-nationality"
              class="form-control"
              data-field="nationality"
              placeholder="VD: Việt Nam"
              value="${UiUtils.escapeHtml(formDraft.register.nationality)}"
            >
            <div class="field-error" data-field-error="nationality"></div>
          </div>
        </form>
      `;
    };

    const syncDraftFromModal = (modalEl) => {
      if (activeTab === 'login') {
        const idEl = modalEl.querySelector('#auth-login-identifier');
        const pwEl = modalEl.querySelector('#auth-login-password');
        if (idEl) formDraft.login.identifier = idEl.value;
        if (pwEl) formDraft.login.password = pwEl.value;
      } else {
        const read = (sel) => modalEl.querySelector(sel)?.value ?? '';
        if (modalEl.querySelector('#auth-reg-fullname')) {
          formDraft.register.fullName = read('#auth-reg-fullname');
          formDraft.register.phone = read('#auth-reg-phone');
          formDraft.register.email = read('#auth-reg-email');
          formDraft.register.password = read('#auth-reg-password');
          formDraft.register.idType = read('#auth-reg-idtype') || 'CCCD';
          formDraft.register.idNumber = read('#auth-reg-idnumber');
          formDraft.register.nationality = read('#auth-reg-nationality') || 'Việt Nam';
        }
      }
    };

    UiUtils.openModal({
      title: activeTab === 'login' ? 'Đăng nhập Tài khoản Khách' : 'Đăng ký Tài khoản Khách hàng',
      contentHtml: renderBodyHtml(),
      footerHtml: `
        <button type="button" class="btn btn-outline" id="btn-auth-cancel">Đóng</button>
        <button type="button" class="btn btn-primary" id="btn-auth-submit">
          ${activeTab === 'login' ? 'Đăng nhập' : 'Đăng ký ngay'}
        </button>
      `,
      onMount(modalEl, close) {
        const titleEl = modalEl.querySelector('#pms-modal-title');
        const bodyEl = modalEl.querySelector('.modal-body');
        const submitBtn = modalEl.querySelector('#btn-auth-submit');
        const cancelBtn = modalEl.querySelector('#btn-auth-cancel');

        const bindModalEvents = () => {
          const bannerEl = modalEl.querySelector('#auth-modal-error-banner');

          modalEl.querySelectorAll('[data-auth-tab]').forEach((tabBtn) => {
            tabBtn.addEventListener('click', () => {
              const nextTab = tabBtn.getAttribute('data-auth-tab');
              if (!nextTab || nextTab === activeTab) return;
              syncDraftFromModal(modalEl);
              activeTab = nextTab;
              if (titleEl) {
                titleEl.textContent =
                  activeTab === 'login'
                    ? 'Đăng nhập Tài khoản Khách'
                    : 'Đăng ký Tài khoản Khách hàng';
              }
              if (submitBtn) {
                submitBtn.textContent = activeTab === 'login' ? 'Đăng nhập' : 'Đăng ký ngay';
              }
              if (bodyEl) {
                bodyEl.innerHTML = renderBodyHtml();
                bindModalEvents();
              }
            });
          });

          const fillDemoBtn = modalEl.querySelector('#btn-fill-demo-account');
          if (fillDemoBtn) {
            fillDemoBtn.addEventListener('click', () => {
              const idInput = modalEl.querySelector('#auth-login-identifier');
              const pwInput = modalEl.querySelector('#auth-login-password');
              if (idInput) idInput.value = 'minh.nguyen@example.com';
              if (pwInput) pwInput.value = '123456';
              formDraft.login.identifier = 'minh.nguyen@example.com';
              formDraft.login.password = '123456';
              UiUtils.clearFieldErrors(modalEl);
              UiUtils.clearErrorBanner(bannerEl);
            });
          }

          const loginForm = modalEl.querySelector('#auth-login-form');
          if (loginForm) {
            loginForm.addEventListener('submit', (ev) => {
              ev.preventDefault();
              handleAuthSubmit();
            });
          }

          const registerForm = modalEl.querySelector('#auth-register-form');
          if (registerForm) {
            registerForm.addEventListener('submit', (ev) => {
              ev.preventDefault();
              handleAuthSubmit();
            });
          }
        };

        const handleAuthSubmit = async () => {
          const bannerEl = modalEl.querySelector('#auth-modal-error-banner');
          syncDraftFromModal(modalEl);
          UiUtils.clearFieldErrors(modalEl);
          UiUtils.clearErrorBanner(bannerEl);

          if (submitBtn) submitBtn.disabled = true;
          try {
            let authResult = null;
            if (activeTab === 'login') {
              const credentials = {
                identifier: formDraft.login.identifier,
                password: formDraft.login.password,
              };
              if (localStore.isBackendMode()) {
                const res = await localStore.authBackend('/api/auth/login', credentials);
                appState = res.state;
                authResult = res.data;
              } else {
                const res = localStore.update((draft) => loginCustomer(draft, credentials));
                appState = res.state;
                authResult = res.result;
              }
            } else {
              const regPayload = {
                fullName: formDraft.register.fullName,
                phone: formDraft.register.phone,
                email: formDraft.register.email,
                password: formDraft.register.password,
                idType: formDraft.register.idType,
                idNumber: formDraft.register.idNumber,
                nationality: formDraft.register.nationality,
              };
              if (localStore.isBackendMode()) {
                const res = await localStore.authBackend('/api/auth/register', {
                  ...regPayload,
                  now: simulatedNow,
                });
                appState = res.state;
                authResult = res.data;
              } else {
                const res = localStore.update((draft) =>
                  registerCustomer(draft, regPayload, simulatedNow)
                );
                appState = res.state;
                authResult = res.result;
              }
            }

            updateStorageIndicator();
            updateSidebarRoomLegend();
            updateHeaderAuthControls();
            close();
            renderActiveScreen();

            const welcomeName = authResult?.guest?.fullName || authResult?.account?.email || '';
            UiUtils.showToast(
              activeTab === 'login'
                ? `Xin chào ${welcomeName}! Thông tin của bạn sẽ được tự động điền khi đặt phòng.`
                : `Đăng ký tài khoản thành công cho ${welcomeName}!`,
              'success',
              { title: activeTab === 'login' ? 'Đăng nhập thành công' : 'Đăng ký thành công' }
            );
          } catch (err) {
            UiUtils.applyDomainError(modalEl, bannerEl, err);
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }
        };

        if (cancelBtn) {
          cancelBtn.addEventListener('click', close);
        }
        if (submitBtn) {
          submitBtn.addEventListener('click', handleAuthSubmit);
        }

        bindModalEvents();
      },
    });
  }

  const backendReadyPromise = (async () => {
    const probe = await localStore.detectBackend({ timeoutMs: 600 });
    if (!probe.available) {
      localStore.setBackendMode(false);
      updateStorageIndicator();
      return false;
    }
    try {
      const remoteState = await localStore.loadFromBackend();
      appState = remoteState;
      updateStorageIndicator();
      updateSidebarRoomLegend();
      updateHeaderAuthControls();
      renderActiveScreen();
      return true;
    } catch {
      localStore.setBackendMode(false);
      updateStorageIndicator();
      return false;
    }
  })();

  const ctx = {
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
      openAuthModal(mode);
    },
    logoutCustomer() {
      return performLogout();
    },
    commit(mutator, { rerender = true } = {}) {
      const { state, result } = localStore.update(mutator);
      appState = state;
      updateStorageIndicator();
      updateSidebarRoomLegend();
      updateHeaderAuthControls();
      if (rerender) {
        renderActiveScreen();
      }
      syncStateToBackendAsync(state);
      return result;
    },
    replaceState(nextState, { rerender = true } = {}) {
      appState = localStore.save(nextState);
      updateStorageIndicator();
      updateSidebarRoomLegend();
      updateHeaderAuthControls();
      if (rerender) {
        renderActiveScreen();
      }
      syncStateToBackendAsync(appState);
      return appState;
    },
    resetToSeed() {
      appState = localStore.resetToSeedData();
      simulatedNow = DEFAULT_SIMULATED_NOW;
      persistSimulatedNow(simulatedNow);
      routeParams = {};
      syncClockControls();
      updateStorageIndicator();
      updateSidebarRoomLegend();
      updateHeaderAuthControls();
      updateActiveNav();
      renderActiveScreen();

      if (localStore.isBackendMode()) {
        localStore
          .resetBackend()
          .then((freshState) => {
            appState = freshState;
            updateStorageIndicator();
            updateSidebarRoomLegend();
            updateHeaderAuthControls();
            updateActiveNav();
            renderActiveScreen();
            UiUtils.showToast(
              'Đã khôi phục SQLite Backend về dữ liệu mẫu chuẩn (20 phòng, 13 dịch vụ, đồng hồ 02/12/2026 14:35).',
              'success',
              { title: 'Khôi phục dữ liệu mẫu' }
            );
          })
          .catch((err) => {
            UiUtils.showToast(err.message, 'error', {
              title: 'Lỗi khôi phục SQLite Backend',
            });
          });
      } else {
        UiUtils.showToast(
          'Đã khôi phục dữ liệu mẫu chuẩn (20 phòng, 13 dịch vụ, đồng hồ 02/12/2026 14:35).',
          'success',
          { title: 'Khôi phục dữ liệu mẫu' }
        );
      }
      return appState;
    },
    getNow() {
      return simulatedNow;
    },
    getNowDate() {
      return extractIsoDate(simulatedNow);
    },
    setNow(nextTimeInput, { notifyClockHook = true } = {}) {
      simulatedNow = normalizeIsoDateTime(nextTimeInput);
      persistSimulatedNow(simulatedNow);
      syncClockControls();
      updateActiveNav();

      if (notifyClockHook) {
        const entry = SCREEN_MAP.get(activeScreenId);
        if (typeof entry?.module?.onClockChange === 'function' && screenOutlet) {
          entry.module.onClockChange(screenOutlet, ctx);
        } else {
          renderActiveScreen();
        }
      }
      return simulatedNow;
    },
    advanceMinutes(minutes) {
      const next = addMinutes(simulatedNow, minutes);
      return ctx.setNow(next);
    },
    navigate(screenId, params = {}) {
      const target = SCREEN_MAP.has(screenId) ? screenId : 'screen-1';
      routeParams = params && typeof params === 'object' ? { ...params } : {};
      if (parseScreenIdFromHash(window.location.hash) !== target) {
        preserveRouteParamsOnHashChange = true;
        window.location.hash = `#${target}`;
      } else {
        activeScreenId = target;
        updateActiveNav();
        renderActiveScreen();
      }
      closeMobileSidebar();
    },
    getRouteParams() {
      return { ...routeParams };
    },
    refresh() {
      appState = localStore.load();
      updateStorageIndicator();
      updateSidebarRoomLegend();
      updateHeaderAuthControls();
      renderActiveScreen();
      if (localStore.isBackendMode()) {
        localStore
          .loadFromBackend()
          .then((freshState) => {
            appState = freshState;
            updateStorageIndicator();
            updateSidebarRoomLegend();
            updateHeaderAuthControls();
            renderActiveScreen();
          })
          .catch(() => {});
      }
    },
  };

  function renderActiveScreen() {
    if (!screenOutlet) return;
    const entry = SCREEN_MAP.get(activeScreenId) || SCREEN_REGISTRY[0];
    const mod = entry.module;
    screenOutlet.innerHTML = '';

    try {
      if (typeof mod.render === 'function') {
        mod.render(screenOutlet, ctx);
      } else if (typeof mod.default === 'function') {
        mod.default(screenOutlet, ctx);
      } else {
        throw new Error(`Màn hình "${entry.id}" chưa xuất hàm render(container, ctx).`);
      }
    } catch (err) {
      UiUtils.renderErrorBanner(screenOutlet, err, {
        title: `Lỗi hiển thị màn hình ${entry.id}`,
      });
    }
  }

  function handleHashChange() {
    const nextScreenId = parseScreenIdFromHash(window.location.hash);
    if (nextScreenId !== activeScreenId && !preserveRouteParamsOnHashChange) {
      routeParams = {};
    }
    preserveRouteParamsOnHashChange = false;
    activeScreenId = nextScreenId;
    updateActiveNav();
    renderActiveScreen();
    closeMobileSidebar();
  }

  if (clockInput) {
    clockInput.addEventListener('change', (ev) => {
      const raw = ev.target.value;
      if (!raw) return;
      try {
        ctx.setNow(`${raw}:00`);
        UiUtils.showToast(
          `Đồng hồ kiểm thử chuyển sang ${UiUtils.formatDateTime(simulatedNow)}.`,
          'info',
          { title: 'Cập nhật đồng hồ' }
        );
      } catch (err) {
        syncClockControls();
        UiUtils.showToast(err.message, 'error');
      }
    });
  }

  if (clockPresetSelect) {
    clockPresetSelect.addEventListener('change', (ev) => {
      const preset = ev.target.value;
      if (!preset) return;
      const currentDate = ctx.getNowDate();
      let targetIso = simulatedNow;
      let label = '';

      switch (preset) {
        case 'early-100':
          targetIso = `${currentDate}T05:30:00`;
          label = 'Mốc 05:30 — Early Check-in trước 06:00 (100% giá 1 đêm, BR-06)';
          break;
        case 'early-50':
          targetIso = `${currentDate}T07:30:00`;
          label = 'Mốc 07:30 — Early Check-in 06:00–08:59 (50% giá 1 đêm, BR-06)';
          break;
        case 'early-30':
          targetIso = `${currentDate}T10:30:00`;
          label = 'Mốc 10:30 — Early Check-in 09:00–13:59 (30% giá 1 đêm, BR-06)';
          break;
        case 'std-1400':
          targetIso = `${currentDate}T14:35:00`;
          label = 'Mốc 14:35 — Giờ nhận phòng chuẩn (0% phụ thu)';
          break;
        case 'late-30':
          targetIso = `${currentDate}T13:30:00`;
          label = 'Mốc 13:30 — Late Check-out 12:01–15:00 (30% giá 1 đêm, BR-07)';
          break;
        case 'late-50':
          targetIso = `${currentDate}T16:00:00`;
          label = 'Mốc 16:00 — Late Check-out 15:01–18:00 (50% giá 1 đêm, BR-07)';
          break;
        case 'noshow-1815':
          targetIso = `${currentDate}T18:15:00`;
          label = 'Mốc 18:15 — Quá hạn giữ phòng 18:00 (No-show BR-05)';
          break;
        case 'police-2320':
          targetIso = `${currentDate}T23:20:00`;
          label = 'Mốc 23:20 — Sau 23:00 (Hạn thông báo lưu trú 08:00 sáng hôm sau, BR-10)';
          break;
        case 'next-day':
          targetIso = `${DateRange.addDays(currentDate, 1)}T14:00:00`;
          label = 'Chuyển sang 14:00 ngày kế tiếp';
          break;
        case 'reset-default':
          targetIso = DEFAULT_SIMULATED_NOW;
          label = 'Khôi phục mốc mẫu 02/12/2026 14:35';
          break;
        default:
          break;
      }

      ev.target.value = '';
      ctx.setNow(targetIso);
      UiUtils.showToast(label, 'info', { title: 'Đồng hồ kiểm thử' });
    });
  }

  if (btnPlus16m) {
    btnPlus16m.addEventListener('click', () => {
      ctx.advanceMinutes(16);
      UiUtils.showToast(
        `Đã tua +16 phút -> ${UiUtils.formatDateTime(simulatedNow)} (kiểm tra hết hạn giữ chỗ 15p BR-03).`,
        'info',
        { title: 'Tua thời gian +16 phút' }
      );
    });
  }

  if (btnResetSeed) {
    btnResetSeed.addEventListener('click', () => {
      ctx.resetToSeed();
    });
  }

  if (authControlsEl) {
    authControlsEl.addEventListener('click', (ev) => {
      const target = ev.target.closest('button');
      if (!target) return;
      if (target.id === 'btn-open-login') {
        openAuthModal('login');
      } else if (target.id === 'btn-open-register') {
        openAuthModal('register');
      } else if (target.id === 'btn-customer-logout') {
        performLogout();
      }
    });
  }

  if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener('click', () => {
      if (sidebarEl?.classList.contains('is-open')) {
        closeMobileSidebar();
      } else {
        openMobileSidebar();
      }
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', closeMobileSidebar);
  }

  if (navContainer) {
    navContainer.addEventListener('click', (ev) => {
      const link = ev.target.closest('.nav-item[data-screen]');
      if (!link) return;
      routeParams = {};
      closeMobileSidebar();
    });
  }

  window.addEventListener('hashchange', handleHashChange);

  if (!window.location.hash) {
    window.history.replaceState(null, '', '#screen-1');
    activeScreenId = 'screen-1';
  }

  syncClockControls();
  updateStorageIndicator();
  updateSidebarRoomLegend();
  updateHeaderAuthControls();
  updateActiveNav();
  renderActiveScreen();

  // Phơi bày tham chiếu đọc nhanh cho debugging / kiểm thử trình duyệt
  window.__SGU_PMS__ = ctx;
  return ctx;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapApp);
  } else {
    bootstrapApp();
  }
}
