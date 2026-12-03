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
import { getCurrentCustomer } from './domain/AuthService.js';
import * as UiUtils from './ui/UiUtils.js';
import {
  openCustomerAuthModal,
  performCustomerLogout,
  renderHeaderAuthControls,
} from './ui/AuthModal.js';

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
    renderHeaderAuthControls(authControlsEl, appState, UiUtils);
  }

  function performLogout() {
    return performCustomerLogout({
      localStore,
      ui: UiUtils,
      onAfterLogout(nextState) {
        appState = nextState;
        updateStorageIndicator();
        updateSidebarRoomLegend();
        updateHeaderAuthControls();
        renderActiveScreen();
      },
    });
  }

  function openAuthModal(initialMode = 'login') {
    openCustomerAuthModal({
      initialMode,
      localStore,
      ui: UiUtils,
      getNow: () => simulatedNow,
      onAfterAuth(nextState) {
        appState = nextState;
        updateStorageIndicator();
        updateSidebarRoomLegend();
        updateHeaderAuthControls();
        renderActiveScreen();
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
    appMode: 'admin',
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
          .waitForPendingSync()
          .then(() => localStore.loadFromBackend())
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
    window.history.replaceState(null, '', '#screen-3');
    activeScreenId = 'screen-3';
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
