/**
 * LocalStore.js — Lớp lưu trữ trạng thái ứng dụng (State Persistence).
 * - Khi chạy trên trình duyệt: lưu & tải dữ liệu JSON từ `localStorage`.
 * - Khi chạy trên Node.js (hoặc trình duyệt chặn storage): tự động fallback sang bộ nhớ in-memory.
 * - Hỗ trợ `resetToSeedData()` để khôi phục dữ liệu chuẩn 20 phòng & 13 dịch vụ.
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
   */
  constructor({ storageKey = DEFAULT_STORAGE_KEY, storage = undefined } = {}) {
    this.storageKey = storageKey;
    const candidateStorage =
      storage !== undefined ? storage : resolveDefaultStorage();

    this._backend = isValidStorageBackend(candidateStorage) ? candidateStorage : null;
  }

  /**
   * Trả về chế độ lưu trữ hiện hành ('localStorage' hoặc 'memory').
   * @returns {'localStorage' | 'memory'}
   */
  getStorageMode() {
    return this._backend ? 'localStorage' : 'memory';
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
