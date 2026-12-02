/**
 * ComplianceService.js — Quản lý tuân thủ Thông báo lưu trú theo Luật Cư trú sửa đổi (BR-10).
 * - Tính hạn khai báo lưu trú: nhận phòng < 23:00 -> 23:00 cùng ngày; >= 23:00 -> 08:00 sáng hôm sau.
 * - Kiểm tra đầy đủ giấy tờ tùy thân (CCCD / Passport) của tất cả khách trong Stay.
 * - Gửi thông báo lưu trú qua mock PoliceResidenceAdapter và cập nhật mã xác nhận ackCode.
 */

import { DateRange } from './DateRange.js';
import { PoliceResidenceAdapter } from './PoliceResidenceAdapter.js';
import {
  DomainError,
  compareDateTimes,
  ensureStateArray,
  formatDateTime,
  nextEntityId,
  parseDateTimeParts,
} from './DomainUtils.js';

const VALID_ID_TYPES = new Set(['CCCD', 'PASSPORT', 'CMND']);
const CCCD_REGEX = /^\d{12}$/;
const CMND_REGEX = /^(?:\d{9}|\d{12})$/;
const PASSPORT_REGEX = /^[A-Za-z0-9]{6,20}$/;

export { PoliceResidenceAdapter };

export class ComplianceService {
  /**
   * @param {Object} [options]
   * @param {PoliceResidenceAdapter} [options.policeAdapter]
   */
  constructor({ policeAdapter = new PoliceResidenceAdapter() } = {}) {
    this.policeAdapter = policeAdapter;
  }

  /**
   * Tính thời hạn pháp lý phải gửi thông báo lưu trú theo BR-10:
   * - Giờ nhận phòng < 23:00 -> 23:00 cùng ngày.
   * - Giờ nhận phòng >= 23:00 -> 08:00 sáng ngày hôm sau.
   * @param {string | Date} checkInDateTime
   * @returns {string} Chuỗi DateTime chuẩn 'YYYY-MM-DDTHH:mm:ss'
   */
  calculateDeadline(checkInDateTime) {
    const parts = parseDateTimeParts(checkInDateTime);
    if (parts.hour < 23) {
      return `${parts.dateStr}T23:00:00`;
    }
    const nextDay = DateRange.addDays(parts.dateStr, 1);
    return `${nextDay}T08:00:00`;
  }

  /**
   * Kiểm tra thông tin định danh cá nhân (CCCD / Hộ chiếu) phục vụ khai báo Công an.
   * @param {Object} guest
   * @returns {{ valid: boolean, errors: Array<{ field: string, message: string }> }}
   */
  validateGuestIdentity(guest) {
    const errors = [];
    if (!guest || typeof guest !== 'object') {
      return {
        valid: false,
        errors: [{ field: 'guest', message: 'Thông tin khách lưu trú không hợp lệ.' }],
      };
    }

    if (!String(guest.fullName ?? '').trim()) {
      errors.push({ field: 'fullName', message: 'Thiếu họ tên khách lưu trú.' });
    }

    const idType = String(guest.idType ?? '').trim().toUpperCase();
    if (!VALID_ID_TYPES.has(idType)) {
      errors.push({
        field: 'idType',
        message: 'Loại giấy tờ phải là CCCD, PASSPORT hoặc CMND.',
      });
    }

    const idNumber = String(guest.idNumber ?? '').trim();
    if (!idNumber) {
      errors.push({
        field: 'idNumber',
        message: `Khách "${guest.fullName || 'N/A'}" thiếu số CCCD/Hộ chiếu.`,
      });
    } else if (idType === 'CCCD' && !CCCD_REGEX.test(idNumber)) {
      errors.push({
        field: 'idNumber',
        message: `Số CCCD "${idNumber}" của khách "${guest.fullName}" phải gồm đúng 12 chữ số.`,
      });
    } else if (idType === 'CMND' && !CMND_REGEX.test(idNumber)) {
      errors.push({
        field: 'idNumber',
        message: `Số CMND "${idNumber}" của khách "${guest.fullName}" phải gồm 9 hoặc 12 chữ số.`,
      });
    } else if (idType === 'PASSPORT' && !PASSPORT_REGEX.test(idNumber)) {
      errors.push({
        field: 'idNumber',
        message: `Số Hộ chiếu "${idNumber}" của khách "${guest.fullName}" phải gồm 6–20 ký tự chữ/số.`,
      });
    }

    if (!String(guest.nationality ?? '').trim()) {
      errors.push({
        field: 'nationality',
        message: `Khách "${guest.fullName || 'N/A'}" thiếu thông tin quốc tịch.`,
      });
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Kiểm tra lượt lưu trú đã quá hạn thông báo lưu trú nhưng chưa khai báo hay chưa.
   * @param {Object} stay
   * @param {string | Date} [now]
   * @returns {boolean}
   */
  isDeclarationOverdue(stay, now) {
    if (!stay || stay.residenceDeclared) {
      return false;
    }
    const deadline = stay.declarationDeadline || this.calculateDeadline(stay.checkInTime);
    return compareDateTimes(formatDateTime(now), deadline) > 0;
  }

  /**
   * Kiểm tra đầy đủ CCCD/Passport của tất cả khách trong Stay, gửi qua PoliceResidenceAdapter,
   * trả về ackCode và cập nhật stay.residenceDeclared = true.
   * @param {Object} state
   * @param {string} stayId
   * @param {string | Date} [now]
   * @param {Object} [options]
   * @param {boolean} [options.simulateFailure=false]
   * @param {boolean} [options.forceResend=false]
   * @returns {{ declaration: Object, stay: Object, ackCode: string, deadline: string, declaredAt: string | null, isLate: boolean, alreadyDeclared: boolean }}
   */
  declareResidence(state, stayId, now, options = {}) {
    const stays = state?.stays || [];
    const stay = stays.find((s) => s.stayId === stayId);
    if (!stay) {
      throw new DomainError('STAY_NOT_FOUND', `Không tìm thấy lượt lưu trú "${stayId}".`, {
        field: 'stayId',
      });
    }

    const stayGuestLinks = (state?.stayGuests || []).filter((sg) => sg.stayId === stayId);
    const guests = stayGuestLinks
      .map((sg) => (state?.guests || []).find((g) => g.guestId === sg.guestId))
      .filter(Boolean);

    if (guests.length === 0) {
      throw new DomainError(
        'NO_STAY_GUESTS',
        `Lượt lưu trú "${stayId}" chưa có danh sách khách lưu trú để khai báo (BR-10).`,
        { field: 'guestList' }
      );
    }

    const invalidDetails = [];
    for (const guest of guests) {
      const check = this.validateGuestIdentity(guest);
      if (!check.valid) {
        invalidDetails.push({
          guestId: guest.guestId,
          fullName: guest.fullName,
          errors: check.errors,
        });
      }
    }

    if (invalidDetails.length > 0) {
      const firstError = invalidDetails[0].errors[0];
      throw new DomainError(
        'INVALID_GUEST_IDENTITY',
        `Không thể gửi thông báo lưu trú: ${firstError.message}`,
        {
          field: firstError.field || 'idNumber',
          details: { invalidGuests: invalidDetails },
        }
      );
    }

    const deadline = stay.declarationDeadline || this.calculateDeadline(stay.checkInTime);
    const declarations = ensureStateArray(state, 'residenceDeclarations');
    let declaration = declarations.find((d) => d.stayId === stayId) || null;

    if (stay.residenceDeclared && stay.declarationAckCode && !options.forceResend) {
      return {
        declaration,
        stay,
        ackCode: stay.declarationAckCode,
        deadline,
        declaredAt: declaration?.declaredAt ?? null,
        isLate: declaration?.declaredAt
          ? compareDateTimes(declaration.declaredAt, deadline) > 0
          : false,
        alreadyDeclared: true,
      };
    }

    const nowStr = formatDateTime(now);
    const room = (state?.rooms || []).find((r) => r.roomId === stay.roomId) || null;
    const response = this.policeAdapter.submitDeclaration({
      stay,
      room,
      guests,
      deadline,
      now: nowStr,
      simulateFailure: Boolean(options.simulateFailure),
    });

    if (!declaration) {
      declaration = {
        declarationId: nextEntityId(declarations, 'RD', 'declarationId', 3),
        stayId: stay.stayId,
        declarationDeadline: deadline,
        declaredAt: null,
        status: 'PENDING',
        ackCode: null,
        guestCount: guests.length,
        errorMessage: null,
      };
      declarations.push(declaration);
    }

    if (!response.success) {
      stay.residenceDeclared = false;
      stay.declarationDeadline = deadline;
      stay.declarationAckCode = null;
      declaration.declarationDeadline = deadline;
      declaration.status = 'FAILED';
      declaration.guestCount = guests.length;
      declaration.errorMessage = response.errorMessage;

      throw new DomainError('POLICE_PORTAL_UNAVAILABLE', response.errorMessage, {
        details: { stayId, deadline, declarationId: declaration.declarationId },
      });
    }

    stay.residenceDeclared = true;
    stay.declarationDeadline = deadline;
    stay.declarationAckCode = response.ackCode;

    declaration.declarationDeadline = deadline;
    declaration.declaredAt = response.declaredAt;
    declaration.status = 'DECLARED';
    declaration.ackCode = response.ackCode;
    declaration.guestCount = guests.length;
    declaration.errorMessage = null;

    return {
      declaration,
      stay,
      ackCode: response.ackCode,
      deadline,
      declaredAt: response.declaredAt,
      isLate: compareDateTimes(response.declaredAt, deadline) > 0,
      alreadyDeclared: false,
    };
  }

  static calculateDeadline(checkInDateTime) {
    return defaultComplianceService.calculateDeadline(checkInDateTime);
  }

  static validateGuestIdentity(guest) {
    return defaultComplianceService.validateGuestIdentity(guest);
  }

  static isDeclarationOverdue(stay, now) {
    return defaultComplianceService.isDeclarationOverdue(stay, now);
  }

  static declareResidence(state, stayId, now, options) {
    return defaultComplianceService.declareResidence(state, stayId, now, options);
  }
}

const defaultComplianceService = new ComplianceService();

export const calculateDeadline = (checkInDateTime) =>
  defaultComplianceService.calculateDeadline(checkInDateTime);
export const validateGuestIdentity = (guest) =>
  defaultComplianceService.validateGuestIdentity(guest);
export const isDeclarationOverdue = (stay, now) =>
  defaultComplianceService.isDeclarationOverdue(stay, now);
export const declareResidence = (state, stayId, now, options) =>
  defaultComplianceService.declareResidence(state, stayId, now, options);
