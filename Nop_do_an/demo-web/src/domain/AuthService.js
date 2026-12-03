/**
 * AuthService.js — Nghiệp vụ Đăng ký, Đăng nhập & Quản lý phiên Khách hàng.
 * - Thuần ES Module, chạy đồng nhất trên cả Node.js (`node --test`) và trình duyệt offline (`index.html`).
 * - Hỗ trợ đầy đủ Inline Validation & Error Banner qua DomainError (`code`, `field`, `fieldErrors`).
 */

import {
  DomainError,
  ensureStateArray,
  formatDateTime,
  hashPassword,
  nextEntityId,
  normalizePhone,
  verifyPassword,
} from './DomainUtils.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ID_TYPES = Object.freeze(['CCCD', 'PASSPORT', 'CMND']);

/**
 * Loại bỏ trường nhạy cảm `passwordHash` khi trả đối tượng account ra tầng UI / REST API.
 * @param {Object | null} account
 * @returns {Object | null}
 */
export function sanitizeAccount(account) {
  if (!account || typeof account !== 'object') return null;
  const { passwordHash, password, ...safeAccount } = account;
  return { ...safeAccount };
}

function validateRegistrationPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new DomainError('INVALID_AUTH_INPUT', 'Dữ liệu đăng ký tài khoản không hợp lệ.');
  }

  const errors = {};
  const errorCodes = {};

  const fullName = String(payload.fullName ?? '').trim();
  if (fullName.length < 2) {
    errors.fullName = 'Họ và tên phải có ít nhất 2 ký tự.';
    errorCodes.fullName = 'INVALID_FULL_NAME';
  } else if (/^\d+$/.test(fullName)) {
    errors.fullName = 'Họ và tên không hợp lệ (không được chỉ gồm chữ số).';
    errorCodes.fullName = 'INVALID_FULL_NAME';
  }

  const email = String(payload.email ?? '').trim().toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Địa chỉ email không đúng định dạng (VD: ten@example.com).';
    errorCodes.email = 'INVALID_EMAIL';
  }

  const phone = normalizePhone(payload.phone);
  const phoneDigits = phone.replace(/^\+/, '');
  if (!phone || !/^\d{9,15}$/.test(phoneDigits)) {
    errors.phone = 'Số điện thoại phải gồm ít nhất 9 chữ số (9–15 chữ số).';
    errorCodes.phone = 'INVALID_PHONE';
  }

  const password = String(payload.password ?? '');
  if (password.length < 6) {
    errors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
    errorCodes.password = 'WEAK_PASSWORD';
  }

  const idType = String(payload.idType ?? 'CCCD').trim().toUpperCase() || 'CCCD';
  if (!VALID_ID_TYPES.includes(idType)) {
    errors.idType = 'Loại giấy tờ tùy thân phải là CCCD, PASSPORT hoặc CMND.';
    errorCodes.idType = 'INVALID_ID_TYPE';
  }

  const rawIdNumber = String(payload.idNumber ?? '').trim();
  const idNumber = idType === 'PASSPORT' ? rawIdNumber.toUpperCase() : rawIdNumber;
  if (idNumber) {
    if (idType === 'CCCD' && !/^\d{12}$/.test(idNumber)) {
      errors.idNumber = 'Số CCCD Việt Nam phải gồm đúng 12 chữ số.';
      errorCodes.idNumber = 'INVALID_ID_NUMBER';
    } else if (idType === 'PASSPORT' && !/^[A-Za-z0-9]{6,15}$/.test(idNumber)) {
      errors.idNumber = 'Số Hộ chiếu (Passport) phải gồm 6–15 ký tự chữ hoặc số.';
      errorCodes.idNumber = 'INVALID_ID_NUMBER';
    } else if (idType === 'CMND' && !/^\d{9,12}$/.test(idNumber)) {
      errors.idNumber = 'Số CMND phải gồm 9–12 chữ số.';
      errorCodes.idNumber = 'INVALID_ID_NUMBER';
    }
  }

  const errorFields = Object.keys(errors);
  if (errorFields.length > 0) {
    const firstField = errorFields[0];
    const err = new DomainError(errorCodes[firstField], errors[firstField], {
      field: firstField,
      details: { fieldErrors: errors },
    });
    err.fieldErrors = errors;
    throw err;
  }

  const nationality = String(payload.nationality ?? 'Việt Nam').trim() || 'Việt Nam';

  return {
    fullName,
    email,
    phone,
    password,
    idType,
    idNumber,
    nationality,
  };
}

/**
 * Đăng ký tài khoản khách hàng mới:
 * - Validate fullName >= 2, email hợp lệ, phone >= 9 số, password >= 6 ký tự
 * - Chống trùng email hoặc phone trong `state.customerAccounts`
 * - Tạo mới hoặc liên kết hồ sơ `Guest` trong `state.guests`
 * - Tự động đăng nhập (`state.currentCustomerId = account.accountId`)
 *
 * @param {Object} state
 * @param {Object} payload
 * @param {string | Date} [now]
 * @returns {{ account: Object, guest: Object }}
 */
export function registerCustomer(state, payload, now) {
  const customerAccounts = ensureStateArray(state, 'customerAccounts');
  const guests = ensureStateArray(state, 'guests');

  const cleaned = validateRegistrationPayload(payload);

  const duplicateEmail = customerAccounts.find(
    (acc) => String(acc.email ?? '').trim().toLowerCase() === cleaned.email
  );
  if (duplicateEmail) {
    throw new DomainError(
      'DUPLICATE_EMAIL',
      `Email "${cleaned.email}" đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc dùng email khác.`,
      { field: 'email' }
    );
  }

  const duplicatePhone = customerAccounts.find(
    (acc) => normalizePhone(acc.phone) === cleaned.phone
  );
  if (duplicatePhone) {
    throw new DomainError(
      'DUPLICATE_PHONE',
      `Số điện thoại "${cleaned.phone}" đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc dùng số khác.`,
      { field: 'phone' }
    );
  }

  const linkedGuestIds = new Set(customerAccounts.map((acc) => acc.guestId));
  let guest = null;

  if (cleaned.idNumber) {
    const existingById = guests.find(
      (g) => String(g.idNumber ?? '').trim().toUpperCase() === cleaned.idNumber.toUpperCase()
    );
    if (existingById) {
      if (linkedGuestIds.has(existingById.guestId)) {
        throw new DomainError(
          'DUPLICATE_ID_NUMBER',
          `Số giấy tờ "${cleaned.idNumber}" đã được gắn với một tài khoản khách hàng khác.`,
          { field: 'idNumber' }
        );
      }
      guest = existingById;
    }
  }

  if (!guest) {
    guest =
      guests.find((g) => {
        if (linkedGuestIds.has(g.guestId)) return false;
        const sameEmail =
          g.email && String(g.email).trim().toLowerCase() === cleaned.email;
        const samePhone =
          g.phone && normalizePhone(g.phone) === cleaned.phone;
        const conflictIdNumber =
          cleaned.idNumber &&
          g.idNumber &&
          String(g.idNumber).trim().toUpperCase() !== cleaned.idNumber.toUpperCase();
        return (sameEmail || samePhone) && !conflictIdNumber;
      }) || null;
  }

  if (guest) {
    guest.fullName = cleaned.fullName;
    guest.phone = cleaned.phone;
    guest.email = cleaned.email;
    if (cleaned.idNumber) {
      guest.idType = cleaned.idType;
      guest.idNumber = cleaned.idNumber;
    }
    if (cleaned.nationality) {
      guest.nationality = cleaned.nationality;
    }
  } else {
    guest = {
      guestId: nextEntityId(guests, 'G', 'guestId', 2),
      fullName: cleaned.fullName,
      phone: cleaned.phone,
      email: cleaned.email,
      idType: cleaned.idType,
      idNumber: cleaned.idNumber,
      nationality: cleaned.nationality,
      guestType: 'KHACH_LE',
    };
    guests.push(guest);
  }

  const account = {
    accountId: nextEntityId(customerAccounts, 'ACC', 'accountId', 2),
    guestId: guest.guestId,
    email: cleaned.email,
    phone: cleaned.phone,
    passwordHash: hashPassword(cleaned.password),
    createdAt: formatDateTime(now),
  };

  customerAccounts.push(account);
  state.currentCustomerId = account.accountId;

  return {
    account: sanitizeAccount(account),
    guest,
  };
}

/**
 * Đăng nhập khách hàng bằng Email hoặc Số điện thoại (không phân biệt hoa thường) & mật khẩu.
 * @param {Object} state
 * @param {{ identifier?: string, password?: string }} credentials
 * @returns {{ account: Object, guest: Object | null }}
 */
export function loginCustomer(state, credentials = {}) {
  const customerAccounts = ensureStateArray(state, 'customerAccounts');
  const guests = ensureStateArray(state, 'guests');

  const rawIdentifier = String(credentials?.identifier ?? '').trim();
  const rawPassword = String(credentials?.password ?? '');

  if (!rawIdentifier) {
    throw new DomainError(
      'INVALID_CREDENTIALS',
      'Vui lòng nhập Email hoặc Số điện thoại để đăng nhập.',
      { field: 'identifier' }
    );
  }

  if (!rawPassword) {
    throw new DomainError(
      'INVALID_CREDENTIALS',
      'Vui lòng nhập mật khẩu đăng nhập.',
      { field: 'password' }
    );
  }

  const normalizedEmail = rawIdentifier.toLowerCase();
  const normalizedPhone = normalizePhone(rawIdentifier);

  const account = customerAccounts.find((acc) => {
    const emailMatch = String(acc.email ?? '').trim().toLowerCase() === normalizedEmail;
    const phoneMatch =
      normalizedPhone !== '' && normalizePhone(acc.phone) === normalizedPhone;
    return emailMatch || phoneMatch;
  });

  if (!account || !verifyPassword(rawPassword, account.passwordHash ?? account.password)) {
    throw new DomainError(
      'INVALID_CREDENTIALS',
      'Email/Số điện thoại hoặc mật khẩu không chính xác.',
      { field: 'password' }
    );
  }

  const guest = guests.find((g) => g.guestId === account.guestId) || null;
  state.currentCustomerId = account.accountId;

  return {
    account: sanitizeAccount(account),
    guest,
  };
}

/**
 * Đăng xuất khách hàng hiện tại.
 * @param {Object} state
 * @returns {{ loggedOut: boolean, currentCustomerId: null }}
 */
export function logoutCustomer(state) {
  if (!state || typeof state !== 'object') {
    throw new DomainError('INVALID_STATE', 'Trạng thái hệ thống (state) không hợp lệ.');
  }
  state.currentCustomerId = null;
  return { loggedOut: true, currentCustomerId: null };
}

/**
 * Trả về thông tin tài khoản và hồ sơ khách đang đăng nhập, hoặc `null` nếu chưa đăng nhập.
 * @param {Object} state
 * @returns {{ account: Object, guest: Object | null } | null}
 */
export function getCurrentCustomer(state) {
  if (!state || typeof state !== 'object' || !state.currentCustomerId) {
    return null;
  }
  const customerAccounts = Array.isArray(state.customerAccounts) ? state.customerAccounts : [];
  const guests = Array.isArray(state.guests) ? state.guests : [];

  const account = customerAccounts.find((acc) => acc.accountId === state.currentCustomerId);
  if (!account) {
    return null;
  }

  const guest = guests.find((g) => g.guestId === account.guestId) || null;
  return {
    account: sanitizeAccount(account),
    guest,
  };
}

export class AuthService {
  static registerCustomer = registerCustomer;
  static loginCustomer = loginCustomer;
  static logoutCustomer = logoutCustomer;
  static getCurrentCustomer = getCurrentCustomer;

  registerCustomer(state, payload, now) {
    return registerCustomer(state, payload, now);
  }

  loginCustomer(state, credentials) {
    return loginCustomer(state, credentials);
  }

  logoutCustomer(state) {
    return logoutCustomer(state);
  }

  getCurrentCustomer(state) {
    return getCurrentCustomer(state);
  }
}
