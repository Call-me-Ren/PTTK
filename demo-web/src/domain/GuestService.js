/**
 * GuestService.js — Quản lý hồ sơ khách lưu trú (UC-08), xác thực giấy tờ tùy thân
 * phục vụ khai báo lưu trú Công an (BR-10) và tra cứu lịch sử Stay của khách.
 *
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

const VALID_ID_TYPES = Object.freeze(['CCCD', 'PASSPORT']);
const VALID_GUEST_TYPES = Object.freeze(['KHACH_LE', 'KHACH_DOAN']);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function stripVietnameseDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function nextGuestId(guests) {
  let maxNum = 0;
  for (const g of guests) {
    const m = /-(\d+)$/.exec(String(g.guestId || ''));
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `G-${pad2(maxNum + 1)}`;
}

function normalizePhone(phone) {
  return String(phone || '').replace(/[\s.-]/g, '').trim();
}

/**
 * Kiểm tra tính hợp lệ của thông tin định danh khách (fullName, idType, idNumber, nationality)
 * phục vụ khai báo lưu trú tới cơ quan Công an theo BR-10 & UC-08.
 * @param {Object} guestInput
 * @returns {{ valid: boolean, errors: Object<string, string>, message: string }}
 */
export function validateGuestIdentity(guestInput) {
  const errors = {};
  const input = guestInput && typeof guestInput === 'object' ? guestInput : {};

  const fullName = String(input.fullName || '').trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Họ và tên khách phải có ít nhất 2 ký tự.';
  } else if (/^\d+$/.test(fullName)) {
    errors.fullName = 'Họ và tên khách không hợp lệ (không được chỉ gồm chữ số).';
  }

  const idType = String(input.idType || '').trim().toUpperCase();
  if (!VALID_ID_TYPES.includes(idType)) {
    errors.idType = 'Loại giấy tờ tùy thân phải là CCCD hoặc PASSPORT.';
  }

  const rawIdNumber = String(input.idNumber || '').trim();
  if (!rawIdNumber) {
    errors.idNumber = 'Số giấy tờ tùy thân (CCCD/Hộ chiếu) không được để trống.';
  } else if (idType === 'CCCD') {
    if (!/^\d{12}$/.test(rawIdNumber)) {
      errors.idNumber = 'Số CCCD Việt Nam phải gồm đúng 12 chữ số (ví dụ: 079200012345).';
    }
  } else if (idType === 'PASSPORT') {
    if (!/^[A-Za-z0-9]{6,15}$/.test(rawIdNumber)) {
      errors.idNumber = 'Số Hộ chiếu (Passport) phải gồm 6–15 ký tự chữ hoặc số.';
    }
  }

  if (input.nationality !== undefined) {
    const nat = String(input.nationality || '').trim();
    if (!nat) {
      errors.nationality = 'Quốc tịch không được để trống để khai báo lưu trú.';
    }
  } else if (idType === 'PASSPORT') {
    errors.nationality = 'Khách sử dụng Hộ chiếu bắt buộc phải khai báo quốc tịch.';
  }

  // Kiểm tra email / SĐT nếu người dùng có nhập
  if (input.phone !== undefined && String(input.phone).trim() !== '') {
    const cleanedPhone = normalizePhone(input.phone);
    if (!/^\+?\d{8,15}$/.test(cleanedPhone)) {
      errors.phone = 'Số điện thoại phải gồm 8–15 chữ số (có thể bắt đầu bằng dấu +).';
    }
  }

  if (input.email !== undefined && input.email !== null && String(input.email).trim() !== '') {
    const email = String(input.email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Địa chỉ email không đúng định dạng.';
    }
  }

  if (input.guestType !== undefined && input.guestType !== null && String(input.guestType).trim() !== '') {
    const gt = String(input.guestType).trim().toUpperCase();
    if (!VALID_GUEST_TYPES.includes(gt)) {
      errors.guestType = 'Phân loại khách phải là KHACH_LE hoặc KHACH_DOAN.';
    }
  }

  const errorList = Object.values(errors);
  return {
    valid: errorList.length === 0,
    errors,
    message:
      errorList.length === 0
        ? 'Hồ sơ định danh khách hợp lệ cho khai báo lưu trú (BR-10).'
        : errorList[0],
  };
}

/**
 * Tìm kiếm danh sách khách theo từ khóa (họ tên, SĐT, số CCCD/Hộ chiếu, email).
 * Hỗ trợ tìm tiếng Việt có dấu và không dấu.
 */
export function searchGuests(state, keyword = '') {
  if (!state || !Array.isArray(state.guests)) {
    throw new Error('Trạng thái hệ thống (state.guests) không hợp lệ.');
  }

  const trimmed = String(keyword || '').trim();
  const normalizedQuery = stripVietnameseDiacritics(trimmed);

  const matched = !trimmed
    ? [...state.guests]
    : state.guests.filter((g) => {
        const haystacks = [
          g.guestId,
          g.fullName,
          g.phone,
          g.email,
          g.idNumber,
          g.nationality,
        ];
        return haystacks.some((val) =>
          stripVietnameseDiacritics(val).includes(normalizedQuery)
        );
      });

  return matched.map((guest) => ({
    ...guest,
    stayCount: getGuestStayHistory(state, guest.guestId).length,
  }));
}

/**
 * Lấy thông tin chi tiết một khách theo guestId.
 */
export function getGuestById(state, guestId) {
  if (!state || !Array.isArray(state.guests)) {
    throw new Error('Trạng thái hệ thống (state.guests) không hợp lệ.');
  }
  return state.guests.find((g) => g.guestId === guestId) || null;
}

/**
 * Tra cứu khách theo số giấy tờ tùy thân (CCCD / Passport).
 */
export function findGuestByIdNumber(state, idNumber, idType = null) {
  if (!state || !Array.isArray(state.guests)) return null;
  const targetNum = String(idNumber || '').trim().toUpperCase();
  const targetType = idType ? String(idType).trim().toUpperCase() : null;
  return (
    state.guests.find((g) => {
      const sameNum = String(g.idNumber || '').trim().toUpperCase() === targetNum;
      const sameType = targetType
        ? String(g.idType || '').trim().toUpperCase() === targetType
        : true;
      return sameNum && sameType;
    }) || null
  );
}

/**
 * Tạo mới hồ sơ khách lưu trú (UC-08).
 * @param {Object} state
 * @param {Object} guestInput
 */
export function createGuest(state, guestInput) {
  if (!state || !Array.isArray(state.guests)) {
    throw new Error('Trạng thái hệ thống (state.guests) không hợp lệ.');
  }

  const validation = validateGuestIdentity(guestInput);
  if (!validation.valid) {
    const err = new Error(validation.message);
    err.fieldErrors = validation.errors;
    throw err;
  }

  const idType = String(guestInput.idType).trim().toUpperCase();
  const idNumber =
    idType === 'PASSPORT'
      ? String(guestInput.idNumber).trim().toUpperCase()
      : String(guestInput.idNumber).trim();

  const duplicate = state.guests.find(
    (g) => String(g.idNumber || '').trim().toUpperCase() === idNumber.toUpperCase()
  );
  if (duplicate) {
    const err = new Error(
      `Số giấy tờ "${idNumber}" đã tồn tại trong hồ sơ khách "${duplicate.fullName}" (${duplicate.guestId}).`
    );
    err.fieldErrors = { idNumber: err.message };
    throw err;
  }

  const nationality =
    guestInput.nationality !== undefined && String(guestInput.nationality).trim()
      ? String(guestInput.nationality).trim()
      : 'Việt Nam';

  const newGuest = {
    guestId: nextGuestId(state.guests),
    fullName: String(guestInput.fullName).trim(),
    phone: guestInput.phone ? normalizePhone(guestInput.phone) : '',
    email: guestInput.email ? String(guestInput.email).trim() : null,
    idType,
    idNumber,
    nationality,
    guestType: guestInput.guestType
      ? String(guestInput.guestType).trim().toUpperCase()
      : 'KHACH_LE',
  };

  state.guests.push(newGuest);
  return newGuest;
}

/**
 * Cập nhật thông tin hồ sơ khách lưu trú (UC-08).
 * @param {Object} state
 * @param {string} guestId
 * @param {Object} updates
 */
export function updateGuest(state, guestId, updates) {
  if (!state || !Array.isArray(state.guests)) {
    throw new Error('Trạng thái hệ thống (state.guests) không hợp lệ.');
  }

  const guest = state.guests.find((g) => g.guestId === guestId);
  if (!guest) {
    throw new Error(`Không tìm thấy hồ sơ khách "${guestId}".`);
  }

  const merged = {
    fullName: updates.fullName !== undefined ? updates.fullName : guest.fullName,
    phone: updates.phone !== undefined ? updates.phone : guest.phone,
    email: updates.email !== undefined ? updates.email : guest.email,
    idType: updates.idType !== undefined ? updates.idType : guest.idType,
    idNumber: updates.idNumber !== undefined ? updates.idNumber : guest.idNumber,
    nationality:
      updates.nationality !== undefined ? updates.nationality : guest.nationality,
    guestType: updates.guestType !== undefined ? updates.guestType : guest.guestType,
  };

  const validation = validateGuestIdentity(merged);
  if (!validation.valid) {
    const err = new Error(validation.message);
    err.fieldErrors = validation.errors;
    throw err;
  }

  const idType = String(merged.idType).trim().toUpperCase();
  const idNumber =
    idType === 'PASSPORT'
      ? String(merged.idNumber).trim().toUpperCase()
      : String(merged.idNumber).trim();

  const duplicate = state.guests.find(
    (g) =>
      g.guestId !== guestId &&
      String(g.idNumber || '').trim().toUpperCase() === idNumber.toUpperCase()
  );
  if (duplicate) {
    const err = new Error(
      `Số giấy tờ "${idNumber}" bị trùng với hồ sơ khách "${duplicate.fullName}" (${duplicate.guestId}).`
    );
    err.fieldErrors = { idNumber: err.message };
    throw err;
  }

  guest.fullName = String(merged.fullName).trim();
  guest.phone = merged.phone ? normalizePhone(merged.phone) : '';
  guest.email = merged.email ? String(merged.email).trim() : null;
  guest.idType = idType;
  guest.idNumber = idNumber;
  guest.nationality = String(merged.nationality).trim();
  guest.guestType = merged.guestType
    ? String(merged.guestType).trim().toUpperCase()
    : 'KHACH_LE';

  return guest;
}

/**
 * Lấy lịch sử các lượt lưu trú (Stay) của một khách hàng cụ thể (UC-08).
 * Liên kết qua bảng stayGuests và booking.guestId.
 * @param {Object} state
 * @param {string} guestId
 */
export function getGuestStayHistory(state, guestId) {
  if (!state || !Array.isArray(state.stays)) {
    throw new Error('Trạng thái hệ thống (state.stays) không hợp lệ.');
  }

  const stayGuests = Array.isArray(state.stayGuests) ? state.stayGuests : [];
  const bookings = Array.isArray(state.bookings) ? state.bookings : [];
  const rooms = Array.isArray(state.rooms) ? state.rooms : [];
  const roomTypes = Array.isArray(state.roomTypes) ? state.roomTypes : [];
  const folios = Array.isArray(state.folios) ? state.folios : [];
  const declarations = Array.isArray(state.residenceDeclarations)
    ? state.residenceDeclarations
    : [];

  const linkedStayIds = new Set(
    stayGuests.filter((sg) => sg.guestId === guestId).map((sg) => sg.stayId)
  );

  const matchingStays = state.stays.filter((stay) => {
    if (linkedStayIds.has(stay.stayId)) return true;
    const booking = bookings.find((b) => b.bookingId === stay.bookingId);
    return booking && booking.guestId === guestId;
  });

  return matchingStays
    .map((stay) => {
      const booking = bookings.find((b) => b.bookingId === stay.bookingId) || null;
      const room = rooms.find((r) => r.roomId === stay.roomId) || null;
      const roomType = room
        ? roomTypes.find((rt) => rt.roomTypeId === room.roomTypeId) || null
        : null;
      const folio = folios.find((f) => f.stayId === stay.stayId) || null;
      const declaration =
        declarations.find((d) => d.stayId === stay.stayId) || null;
      const sgRecord =
        stayGuests.find(
          (sg) => sg.stayId === stay.stayId && sg.guestId === guestId
        ) || null;

      const totalBill = folio
        ? Math.max(
            0,
            Number(folio.totalRoomCharge || 0) +
              Number(folio.totalServiceCharge || 0) -
              Number(folio.discountAmount || 0)
          )
        : 0;

      return {
        stayId: stay.stayId,
        bookingId: stay.bookingId,
        bookingCode: booking ? booking.bookingCode : null,
        roomId: stay.roomId,
        roomNumber: room ? room.roomNumber : null,
        roomTypeId: roomType ? roomType.roomTypeId : null,
        roomTypeName: roomType ? roomType.name : null,
        checkInDate: stay.checkInDate,
        checkOutDate: stay.checkOutDate,
        checkInTime: stay.checkInTime,
        checkOutTime: stay.checkOutTime,
        status: stay.checkOutTime ? 'DA_TRA_PHONG' : 'DANG_O',
        isPrimaryGuest: sgRecord ? Boolean(sgRecord.isPrimaryGuest) : true,
        residenceDeclared: Boolean(stay.residenceDeclared),
        declarationAckCode:
          stay.declarationAckCode || (declaration ? declaration.ackCode : null),
        folioId: folio ? folio.folioId : null,
        folioStatus: folio ? folio.status : null,
        totalAmount: totalBill,
        balanceDue: folio ? Number(folio.balanceDue || 0) : 0,
      };
    })
    .sort((a, b) => String(b.checkInTime || b.checkInDate).localeCompare(String(a.checkInTime || a.checkInDate)));
}

export class GuestService {
  static validateGuestIdentity = validateGuestIdentity;
  static searchGuests = searchGuests;
  static getGuestById = getGuestById;
  static findGuestByIdNumber = findGuestByIdNumber;
  static createGuest = createGuest;
  static updateGuest = updateGuest;
  static getGuestStayHistory = getGuestStayHistory;

  validateGuestIdentity(guestInput) {
    return validateGuestIdentity(guestInput);
  }

  searchGuests(state, keyword = '') {
    return searchGuests(state, keyword);
  }

  getGuestById(state, guestId) {
    return getGuestById(state, guestId);
  }

  findGuestByIdNumber(state, idNumber, idType = null) {
    return findGuestByIdNumber(state, idNumber, idType);
  }

  createGuest(state, guestInput) {
    return createGuest(state, guestInput);
  }

  updateGuest(state, guestId, updates) {
    return updateGuest(state, guestId, updates);
  }

  getGuestStayHistory(state, guestId) {
    return getGuestStayHistory(state, guestId);
  }
}
