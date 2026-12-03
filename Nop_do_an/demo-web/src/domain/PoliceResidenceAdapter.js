/**
 * PoliceResidenceAdapter.js — Mock Adapter triển khai giao diện IResidenceDeclarationGateway (Pattern: GoF Adapter).
 * Đóng gói việc chuyển đổi hồ sơ Stay + Guest sang XML/JSON gửi tới Cổng thông báo lưu trú của Cơ quan Công an (BR-10).
 */

import { formatDateTime, parseDateTimeParts } from './DomainUtils.js';

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export class PoliceResidenceAdapter {
  /**
   * @param {Object} [config]
   * @param {string} [config.facilityCode='HCM-Q1-HOTEL08']
   * @param {string} [config.portalEndpoint='https://dichvucong.bocongan.gov.vn/luu-tru/api']
   */
  constructor({
    facilityCode = 'HCM-Q1-HOTEL08',
    portalEndpoint = 'https://dichvucong.bocongan.gov.vn/luu-tru/api',
  } = {}) {
    this.facilityCode = facilityCode;
    this.portalEndpoint = portalEndpoint;
    this.sequence = 100;
    /** @type {Array<Object>} */
    this.submissions = [];
  }

  /**
   * Chuyển đổi Stay + Room + danh sách Guest sang gói tin XML chuẩn gửi Bộ Công an.
   * @param {Object} params
   * @param {Object} params.stay
   * @param {Object | null} params.room
   * @param {Array<Object>} params.guests
   * @param {string} params.deadline
   * @returns {string}
   */
  toPoliceXmlPayload({ stay, room, guests, deadline }) {
    const guestNodes = guests
      .map(
        (g) =>
          `    <Guest>\n` +
          `      <FullName>${escapeXml(g.fullName)}</FullName>\n` +
          `      <IdType>${escapeXml(g.idType)}</IdType>\n` +
          `      <IdNumber>${escapeXml(g.idNumber)}</IdNumber>\n` +
          `      <Nationality>${escapeXml(g.nationality)}</Nationality>\n` +
          `    </Guest>`
      )
      .join('\n');

    return (
      `<ResidenceDeclaration facilityCode="${escapeXml(this.facilityCode)}">\n` +
      `  <StayId>${escapeXml(stay.stayId)}</StayId>\n` +
      `  <RoomNumber>${escapeXml(room?.roomNumber ?? '')}</RoomNumber>\n` +
      `  <CheckInTime>${escapeXml(stay.checkInTime)}</CheckInTime>\n` +
      `  <CheckOutDate>${escapeXml(stay.checkOutDate)}</CheckOutDate>\n` +
      `  <DeclarationDeadline>${escapeXml(deadline)}</DeclarationDeadline>\n` +
      `  <Guests count="${guests.length}">\n${guestNodes}\n  </Guests>\n` +
      `</ResidenceDeclaration>`
    );
  }

  /**
   * Gửi khai báo lưu trú tới cổng giả lập Cơ quan Công an.
   * @param {Object} params
   * @param {Object} params.stay
   * @param {Object | null} [params.room=null]
   * @param {Array<Object>} params.guests
   * @param {string} params.deadline
   * @param {string | Date} [params.now]
   * @param {boolean} [params.simulateFailure=false]
   * @returns {{ success: boolean, ackCode: string | null, declaredAt: string, payloadXml: string, errorMessage: string | null }}
   */
  submitDeclaration({
    stay,
    room = null,
    guests,
    deadline,
    now,
    simulateFailure = false,
  }) {
    const declaredAt = formatDateTime(now);
    const payloadXml = this.toPoliceXmlPayload({ stay, room, guests, deadline });

    if (simulateFailure) {
      const errorMessage =
        'Kết nối Cổng Thông báo lưu trú của Cơ quan Công an thất bại hoặc quá thời gian chờ (Timeout).';
      this.submissions.push({
        stayId: stay.stayId,
        declaredAt,
        status: 'FAILED',
        ackCode: null,
        errorMessage,
        payloadXml,
      });
      return {
        success: false,
        ackCode: null,
        declaredAt,
        payloadXml,
        errorMessage,
      };
    }

    this.sequence += 1;
    const { year, month, day } = parseDateTimeParts(declaredAt);
    const yyyymmdd = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
    const ackCode = `CA-HCM-${yyyymmdd}-${String(this.sequence).padStart(3, '0')}`;

    this.submissions.push({
      stayId: stay.stayId,
      declaredAt,
      status: 'DECLARED',
      ackCode,
      errorMessage: null,
      payloadXml,
    });

    return {
      success: true,
      ackCode,
      declaredAt,
      payloadXml,
      errorMessage: null,
    };
  }

  /**
   * Alias tương thích với tên hàm trong sơ đồ thiết kế ch5_class_design.puml.
   */
  declareResidence(params) {
    return this.submitDeclaration(params);
  }
}
