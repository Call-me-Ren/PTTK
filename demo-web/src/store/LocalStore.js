/**
 * LocalStore.js — Lớp lưu trữ trạng thái ứng dụng (State Persistence).
 * - Khi có SQLite Backend (`node server/server.js`): tự động phát hiện `/api/health`,
 *   tải state từ `GET /api/state`, đồng bộ ghi xuống SQLite qua `PUT /api/state`
 *   và khôi phục mẫu qua `POST /api/reset`.
 * - Khi chạy offline (`python -m http.server`): lưu & tải dữ liệu JSON từ `localStorage`.
 * - Khi chạy trên Node.js (hoặc trình duyệt chặn storage): tự động fallback sang bộ nhớ in-memory.
 *
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

import { createSeedData } from '../domain/SeedData.js';

export const DEFAULT_STORAGE_KEY = 'hotel_pms_demo_state_v1';

const REQUIRED_STATE_KEYS = Object.freeze([
  'roomTypes',
  'rooms',
  'services',
  'seasons',
  'ratePlans',
  'promotions',
  'guests',
  'bookings',
  'stays',
  'folios',
  'folioCharges',
]);

const memoryFallbackStore = new Map();

function resolveDefaultStorage() {
  if (typeof globalThis === 'undefined') return null;
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return window.localStorage;
  }
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  if (desc && 'value' in desc) {
    return desc.value;
  }
  if (
    typeof process !== 'undefined' &&
    Array.isArray(process.execArgv) &&
    process.execArgv.some((arg) => arg.startsWith('--localstorage-file'))
  ) {
    return globalThis.localStorage;
  }
  return null;
}

function isValidStorageBackend(candidate) {
  if (!candidate || typeof candidate !== 'object') return false;
  if (
    typeof candidate.getItem !== 'function' ||
    typeof candidate.setItem !== 'function' ||
    typeof candidate.removeItem !== 'function'
  ) {
    return false;
  }
  try {
    const probeKey = '__pms_storage_probe__';
    candidate.setItem(probeKey, '1');
    const ok = candidate.getItem(probeKey) === '1';
    candidate.removeItem(probeKey);
    return ok;
  } catch {
    return false;
  }
}

function isValidStateShape(parsed) {
  if (!parsed || typeof parsed !== 'object') return false;
  return REQUIRED_STATE_KEYS.every((key) => Array.isArray(parsed[key]));
}

function cloneJson(data) {
  return JSON.parse(JSON.stringify(data));
}

export class LocalStore {
  /**
   * @param {Object} [options]
   * @param {string} [options.storageKey]
   * @param {Storage | null} [options.storage] - Có thể truyền mock Storage khi kiểm thử
   * @param {string} [options.apiBase] - Base URL cho REST API khi kết nối SQLite Backend
   */
  constructor({ storageKey = DEFAULT_STORAGE_KEY, storage = undefined, apiBase = '' } = {}) {
    this.storageKey = storageKey;
    this.apiBase = apiBase;
    const candidateStorage =
      storage !== undefined ? storage : resolveDefaultStorage();

    this._backend = isValidStorageBackend(candidateStorage) ? candidateStorage : null;
    this._sqliteBackendActive = false;
    this._syncQueue = Promise.resolve();
  }

  /**
   * Trả về chế độ lưu trữ hiện hành ('sqlite', 'localStorage' hoặc 'memory').
   * @returns {'sqlite' | 'localStorage' | 'memory'}
   */
  getStorageMode() {
    if (this._sqliteBackendActive) {
      return 'sqlite';
    }
    return this._backend ? 'localStorage' : 'memory';
  }

  /**
   * Cho biết store có đang kết nối với SQLite Backend hay không.
   * @returns {boolean}
   */
  isBackendMode() {
    return this._sqliteBackendActive;
  }

  /**
   * Bật/tắt cờ chế độ SQLite Backend.
   * @param {boolean} enabled
   */
  setBackendMode(enabled) {
    this._sqliteBackendActive = Boolean(enabled);
  }

  /**
   * Kiểm tra xem Node.js SQLite Backend có đang chạy tại `/api/health` hay không (timeout mặc định 600ms).
   * @param {Object} [options]
   * @param {number} [options.timeoutMs=600]
   * @param {string} [options.apiBase]
   * @returns {Promise<{ available: boolean, info: Object | null }>}
   */
  async detectBackend({ timeoutMs = 600, apiBase = this.apiBase } = {}) {
    if (typeof fetch !== 'function') {
      return { available: false, info: null };
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const res = await fetch(`${apiBase}/api/health`, {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) {
        return { available: false, info: null };
      }
      const contentType = res.headers?.get?.('content-type') || '';
      if (!contentType.includes('application/json')) {
        return { available: false, info: null };
      }
      const data = await res.json();
      if (data && data.ok === true && data.engine === 'node:sqlite') {
        return { available: true, info: data };
      }
      return { available: false, info: null };
    } catch {
      return { available: false, info: null };
    } finally {
      if (timer !== null) {
        clearTimeout(timer);
      }
    }
  }

  /**
   * Tải toàn bộ state từ SQLite Backend (`GET /api/state`) và đồng bộ vào bộ nhớ đệm cục bộ.
   * @param {Object} [options]
   * @param {string} [options.apiBase]
   * @returns {Promise<Object>}
   */
  async loadFromBackend({ apiBase = this.apiBase } = {}) {
    const res = await fetch(`${apiBase}/api/state`, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Không thể tải dữ liệu từ SQLite Backend (HTTP ${res.status}).`);
    }
    const remoteState = await res.json();
    if (!isValidStateShape(remoteState)) {
      throw new Error('Dữ liệu state trả về từ Backend không hợp lệ.');
    }
    this._sqliteBackendActive = true;
    return this.save(remoteState);
  }

  /**
   * Đồng bộ state xuống SQLite Backend (`PUT /api/state`) tuần tự theo hàng đợi.
   * @param {Object} state
   * @param {Object} [options]
   * @param {string} [options.apiBase]
   * @returns {Promise<Object>}
   */
  syncToBackend(state, { apiBase = this.apiBase } = {}) {
    const payload = cloneJson(state);
    const task = this._syncQueue.then(async () => {
      const res = await fetch(`${apiBase}/api/state`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = body?.error?.message || `Lỗi lưu SQLite Backend (HTTP ${res.status}).`;
        const err = new Error(msg);
        err.code = body?.error?.code || 'BACKEND_SYNC_ERROR';
        err.field = body?.error?.field ?? null;
        err.statusCode = res.status;
        err.details = body?.error?.details || {};
        throw err;
      }

      if (isValidStateShape(body)) {
        return this.save(body);
      }
      return payload;
    });

    this._syncQueue = task.catch(() => {});
    return task;
  }

  /**
   * Yêu cầu SQLite Backend khôi phục dữ liệu về SeedData (`POST /api/reset`).
   * @param {Object} [options]
   * @param {string} [options.apiBase]
   * @returns {Promise<Object>}
   */
  resetBackend({ apiBase = this.apiBase } = {}) {
    const task = this._syncQueue.then(async () => {
      const res = await fetch(`${apiBase}/api/reset`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !isValidStateShape(body)) {
        throw new Error(
          body?.error?.message || `Không thể khôi phục dữ liệu mẫu trên Backend (HTTP ${res.status}).`
        );
      }
      return this.save(body);
    });

    this._syncQueue = task.catch(() => {});
    return task;
  }

  /**
   * Gọi API xác thực khách hàng (/api/auth/register, /api/auth/login, /api/auth/logout)
   * tuần tự trong hàng đợi đồng bộ rồi tải lại state nhất quán từ SQLite Backend.
   * @param {'/api/auth/register' | '/api/auth/login' | '/api/auth/logout'} endpoint
   * @param {Object} [payload]
   * @param {Object} [options]
   * @param {string} [options.apiBase]
   * @returns {Promise<{ data: Object, state: Object }>}
   */
  authBackend(endpoint, payload = {}, { apiBase = this.apiBase } = {}) {
    const task = this._syncQueue.then(async () => {
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload || {}),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error?.message || `Lỗi xác thực tài khoản (HTTP ${res.status}).`;
        const err = new Error(msg);
        err.code = data?.error?.code || 'AUTH_ERROR';
        err.field = data?.error?.field ?? null;
        err.statusCode = res.status;
        err.details = data?.error?.details || {};
        if (data?.error?.details?.fieldErrors) {
          err.fieldErrors = data.error.details.fieldErrors;
        }
        throw err;
      }
      const state = await this.loadFromBackend({ apiBase });
      return { data, state };
    });

    this._syncQueue = task.catch(() => {});
    return task;
  }

  /**
   * Đợi toàn bộ tác vụ đồng bộ Backend đang xếp hàng hoàn tất.
   * @returns {Promise<void>}
   */
  waitForPendingSync() {
    return this._syncQueue;
  }

  /**
   * Đọc trạng thái hiện tại; nếu chưa tồn tại hoặc dữ liệu lỗi, khởi tạo từ SeedData.
   * @returns {Object}
   */
  load() {
    let raw = null;
    try {
      raw = this._backend
        ? this._backend.getItem(this.storageKey)
        : memoryFallbackStore.get(this.storageKey) ?? null;
    } catch {
      raw = memoryFallbackStore.get(this.storageKey) ?? null;
    }

    if (typeof raw === 'string' && raw.trim() !== '') {
      try {
        const parsed = JSON.parse(raw);
        if (isValidStateShape(parsed)) {
          if (!Array.isArray(parsed.customerAccounts)) {
            const seed = createSeedData();
            parsed.customerAccounts = seed.customerAccounts;
          }
          if (parsed.currentCustomerId === undefined) {
            parsed.currentCustomerId = null;
          }
          return parsed;
        }
      } catch {
        // Dữ liệu JSON hỏng -> tự động khởi tạo lại từ SeedData
      }
    }

    return this.resetToSeedData();
  }

  /**
   * Lưu toàn bộ state vào localStorage (hoặc bộ nhớ fallback).
   * @param {Object} state
   * @returns {Object}
   */
  save(state) {
    if (!isValidStateShape(state)) {
      throw new Error('Dữ liệu state không hợp lệ, thiếu các bảng dữ liệu bắt buộc.');
    }

    const serialized = JSON.stringify(state);
    if (this._backend) {
      try {
        this._backend.setItem(this.storageKey, serialized);
      } catch {
        memoryFallbackStore.set(this.storageKey, serialized);
      }
    } else {
      memoryFallbackStore.set(this.storageKey, serialized);
    }

    return cloneJson(state);
  }

  /**
   * Tiện ích đọc -> thực thi hàm biến đổi -> lưu lại state.
   * @param {(state: Object) => any} mutator
   */
  update(mutator) {
    if (typeof mutator !== 'function') {
      throw new Error('mutator phải là một hàm.');
    }
    const state = this.load();
    const result = mutator(state);
    this.save(state);
    return { state, result };
  }

  /**
   * Khôi phục toàn bộ dữ liệu về SeedData mặc định (20 phòng, 13 dịch vụ...).
   * @returns {Object}
   */
  resetToSeedData() {
    const seed = createSeedData();
    this.save(seed);
    return seed;
  }

  /**
   * Xóa dữ liệu đang lưu trong storage cho khóa hiện tại.
   */
  clear() {
    if (this._backend) {
      try {
        this._backend.removeItem(this.storageKey);
      } catch {
        // Bỏ qua nếu backend lỗi
      }
    }
    memoryFallbackStore.delete(this.storageKey);
  }
}

export const localStore = new LocalStore();
