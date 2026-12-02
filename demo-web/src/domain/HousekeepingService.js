/**
 * HousekeepingService.js — Quản lý vòng đời buồng phòng & bảo trì theo SMD-01, BR-11 & UC-07.
 *
 * Quy tắc chuyển đổi trạng thái được phép (SMD-01):
 * - TRONG_BAN -> DANG_DON | BAO_TRI
 * - DANG_DON  -> TRONG_SACH | BAO_TRI
 * - TRONG_SACH -> BAO_TRI
 * - BAO_TRI   -> TRONG_BAN | TRONG_SACH
 * - CO_KHACH  -> KHÔNG ĐƯỢC chuyển qua Housekeeping (đặc biệt CHẶN CO_KHACH -> BAO_TRI);
 *                chỉ chuyển CO_KHACH -> TRONG_BAN khi Check-out hoặc Đổi phòng.
 *
 * Chạy thuần ES Module trên cả Node.js và trình duyệt offline.
 */

import { DateRange } from './DateRange.js';
import { RoomStatus } from './SeedData.js';

const ALLOWED_TRANSITIONS = Object.freeze({
  [RoomStatus.TRONG_BAN]: [RoomStatus.DANG_DON, RoomStatus.BAO_TRI],
  [RoomStatus.DANG_DON]: [RoomStatus.TRONG_SACH, RoomStatus.BAO_TRI],
  [RoomStatus.TRONG_SACH]: [RoomStatus.BAO_TRI],
  [RoomStatus.BAO_TRI]: [RoomStatus.TRONG_BAN, RoomStatus.TRONG_SACH],
  [RoomStatus.CO_KHACH]: [],
});

const STATUS_LABELS = Object.freeze({
  [RoomStatus.TRONG_SACH]: 'Trống sạch',
  [RoomStatus.CO_KHACH]: 'Có khách',
  [RoomStatus.TRONG_BAN]: 'Trống bẩn',
  [RoomStatus.DANG_DON]: 'Đang dọn',
  [RoomStatus.BAO_TRI]: 'Bảo trì',
});

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

function formatLocalDateTime(date) {
  return (
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`
  );
}

function normalizeLoggedAt(now) {
  if (now === null || now === undefined || now === '') {
    return formatLocalDateTime(new Date());
  }
  if (now instanceof Date) {
    if (Number.isNaN(now.getTime())) {
      throw new Error('Thời điểm ghi nhật ký buồng phòng không hợp lệ.');
    }
    return formatLocalDateTime(now);
  }
  if (typeof now === 'string') {
    const trimmed = now.trim();
    const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(trimmed);
    if (m) {
      const d = DateRange.parseDate(m[1]);
      return `${d}T${m[2]}:${m[3]}:${m[4] ?? '00'}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return `${DateRange.parseDate(trimmed)}T00:00:00`;
    }
  }
  throw new Error(`Định dạng thời gian không hợp lệ: "${now}".`);
}

function nextLogId(logs) {
  let maxNum = 0;
  for (const log of logs) {
    const m = /-(\d+)$/.exec(String(log.logId || ''));
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `HK-${pad3(maxNum + 1)}`;
}

function buildDefaultNote(previousStatus, newStatus, roomNumber) {
  if (previousStatus === RoomStatus.TRONG_BAN && newStatus === RoomStatus.DANG_DON) {
    return `Bắt đầu dọn vệ sinh phòng ${roomNumber}`;
  }
  if (previousStatus === RoomStatus.DANG_DON && newStatus === RoomStatus.TRONG_SACH) {
    return `Hoàn tất dọn buồng và nghiệm thu đạt chuẩn phòng ${roomNumber}`;
  }
  if (newStatus === RoomStatus.BAO_TRI) {
    return `Chuyển phòng ${roomNumber} sang bảo trì kỹ thuật`;
  }
  if (previousStatus === RoomStatus.BAO_TRI && newStatus === RoomStatus.TRONG_BAN) {
    return `Hoàn tất sửa chữa phòng ${roomNumber}, chuyển chờ dọn vệ sinh lại`;
  }
  if (previousStatus === RoomStatus.BAO_TRI && newStatus === RoomStatus.TRONG_SACH) {
    return `Hoàn tất bảo trì nhẹ phòng ${roomNumber}, sẵn sàng đón khách`;
  }
  return `Cập nhật trạng thái phòng ${roomNumber}: ${STATUS_LABELS[previousStatus] || previousStatus} -> ${STATUS_LABELS[newStatus] || newStatus}`;
}

function syncRoomTypeActiveCount(state, roomTypeId) {
  if (!Array.isArray(state.roomTypes)) return;
  const rt = state.roomTypes.find((item) => item.roomTypeId === roomTypeId);
  if (!rt) return;
  rt.totalActiveRooms = state.rooms.filter(
    (r) => r.roomTypeId === roomTypeId && r.status !== RoomStatus.BAO_TRI
  ).length;
}

/**
 * Lấy danh sách trạng thái đích hợp lệ theo SMD-01 từ trạng thái hiện tại.
 * @param {string} currentStatus
 * @returns {string[]}
 */
export function getAllowedNextStatuses(currentStatus) {
  return [...(ALLOWED_TRANSITIONS[currentStatus] || [])];
}

/**
 * Chuyển trạng thái buồng phòng tuân thủ SMD-01 & BR-11 và ghi nhật ký housekeepingLogs.
 * @param {Object} state
 * @param {string} roomId
 * @param {string} newStatus
 * @param {string} [note]
 * @param {string} [staffName]
 * @param {string | Date} [now]
 */
export function changeRoomStatus(
  state,
  roomId,
  newStatus,
  note = '',
  staffName = 'Nguyễn Hoài Quân',
  now = null
) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.rooms)) {
    throw new Error('Trạng thái hệ thống (state.rooms) không hợp lệ.');
  }
  if (!Array.isArray(state.housekeepingLogs)) {
    state.housekeepingLogs = [];
  }

  const room = state.rooms.find((r) => r.roomId === roomId || r.roomNumber === roomId);
  if (!room) {
    throw new Error(`Không tìm thấy phòng "${roomId}" trong hệ thống.`);
  }

  const validStatuses = Object.values(RoomStatus);
  if (!validStatuses.includes(newStatus)) {
    throw new Error(
      `Trạng thái buồng phòng "${newStatus}" không hợp lệ. Chỉ chấp nhận: ${validStatuses.join(', ')}.`
    );
  }

  const previousStatus = room.status;

  if (previousStatus === newStatus) {
    throw new Error(
      `Phòng ${room.roomNumber} hiện đang ở trạng thái "${STATUS_LABELS[newStatus]}" (${newStatus}).`
    );
  }

  // Ngoại lệ trọng tâm UC-07 (3c) & BR-11: Chặn chuyển trực tiếp CO_KHACH -> BAO_TRI
  if (previousStatus === RoomStatus.CO_KHACH && newStatus === RoomStatus.BAO_TRI) {
    throw new Error(
      `Không thể chuyển phòng ${room.roomNumber} đang có khách (CO_KHACH) sang Bảo trì (BAO_TRI). Vui lòng yêu cầu Lễ tân thực hiện Đổi phòng (UC-04) trước khi bảo trì!`
    );
  }

  if (previousStatus === RoomStatus.CO_KHACH) {
    throw new Error(
      `Phòng ${room.roomNumber} đang có khách (CO_KHACH), không thể đổi trạng thái trực tiếp tại màn hình Buồng phòng (chỉ chuyển TRONG_BAN khi Check-out hoặc Đổi phòng).`
    );
  }

  const allowedTargets = ALLOWED_TRANSITIONS[previousStatus] || [];
  if (!allowedTargets.includes(newStatus)) {
    const allowedText =
      allowedTargets.length > 0
        ? allowedTargets.map((st) => `${STATUS_LABELS[st]} (${st})`).join(', ')
        : 'Không có';
    throw new Error(
      `Chuyển đổi trạng thái không hợp lệ theo SMD-01/BR-11: ${STATUS_LABELS[previousStatus]} (${previousStatus}) -> ${STATUS_LABELS[newStatus]} (${newStatus}). Từ "${STATUS_LABELS[previousStatus]}" chỉ được chuyển sang: ${allowedText}.`
    );
  }

  const loggedAt = normalizeLoggedAt(now);
  const trimmedNote = note !== null && note !== undefined ? String(note).trim() : '';
  const trimmedStaff =
    staffName !== null && staffName !== undefined && String(staffName).trim()
      ? String(staffName).trim()
      : 'Nguyễn Hoài Quân';

  room.status = newStatus;
  room.updatedAt = loggedAt;

  if (previousStatus === RoomStatus.BAO_TRI || newStatus === RoomStatus.BAO_TRI) {
    syncRoomTypeActiveCount(state, room.roomTypeId);
  }

  const log = {
    logId: nextLogId(state.housekeepingLogs),
    roomId: room.roomId,
    previousStatus,
    newStatus,
    staffName: trimmedStaff,
    note: trimmedNote || buildDefaultNote(previousStatus, newStatus, room.roomNumber),
    loggedAt,
  };

  state.housekeepingLogs.push(log);

  return {
    room,
    log,
  };
}

/**
 * Lọc danh sách phòng theo trạng thái (hoặc trả về toàn bộ 20 phòng nếu status rỗng).
 */
export function listRoomsByStatus(state, status = null) {
  if (!state || !Array.isArray(state.rooms)) return [];
  const list = status
    ? state.rooms.filter((r) => r.status === status)
    : [...state.rooms];
  return list.sort((a, b) => Number(a.roomNumber) - Number(b.roomNumber));
}

/**
 * Lấy lịch sử nhật ký buồng phòng (mới nhất trước), có thể lọc theo roomId.
 */
export function getHousekeepingLogs(state, roomId = null) {
  if (!state || !Array.isArray(state.housekeepingLogs)) return [];
  const filtered = roomId
    ? state.housekeepingLogs.filter((l) => l.roomId === roomId)
    : [...state.housekeepingLogs];
  return filtered.sort((a, b) => String(b.loggedAt).localeCompare(String(a.loggedAt)));
}

export class HousekeepingService {
  static changeRoomStatus = changeRoomStatus;
  static getAllowedNextStatuses = getAllowedNextStatuses;
  static listRoomsByStatus = listRoomsByStatus;
  static getHousekeepingLogs = getHousekeepingLogs;

  changeRoomStatus(
    state,
    roomId,
    newStatus,
    note = '',
    staffName = 'Nguyễn Hoài Quân',
    now = null
  ) {
    return changeRoomStatus(state, roomId, newStatus, note, staffName, now);
  }

  getAllowedNextStatuses(currentStatus) {
    return getAllowedNextStatuses(currentStatus);
  }

  listRoomsByStatus(state, status = null) {
    return listRoomsByStatus(state, status);
  }

  getHousekeepingLogs(state, roomId = null) {
    return getHousekeepingLogs(state, roomId);
  }
}
