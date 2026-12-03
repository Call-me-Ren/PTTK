/**
 * server/server.js — Máy chủ HTTP thuần `node:http` + SQLite (`node:sqlite` 16 bảng).
 * - Không cần `npm install` hay thư viện ngoài; chạy trực tiếp: `node server/server.js`
 * - Phục vụ đồng thời Static files (`index.html`, `src/*`) và REST API (`/api/*`)
 * - Mọi thao tác ghi qua REST API chạy trong transaction `BEGIN IMMEDIATE ... COMMIT` (ROLLBACK nếu lỗi)
 * - Xuất `createAppServer({ dbPath, port })` phục vụ kiểm thử tự động trên `:memory:` / temp DB
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_DB_PATH,
  executeStateMutation,
  getTableCount,
  initSchema,
  loadFullStateFromDb,
  openDatabase,
  resetDatabaseToSeed,
  saveFullStateToDb,
  seedDatabaseIfEmpty,
} from './db.js';
import { DateRange } from '../src/domain/DateRange.js';
import { DomainError, nextEntityId } from '../src/domain/DomainUtils.js';
import { PricingEngine } from '../src/domain/PricingEngine.js';
import { BookingService } from '../src/domain/BookingService.js';
import { StayService } from '../src/domain/StayService.js';
import { ComplianceService } from '../src/domain/ComplianceService.js';
import { FolioService } from '../src/domain/FolioService.js';
import { HousekeepingService } from '../src/domain/HousekeepingService.js';
import { GuestService } from '../src/domain/GuestService.js';
import { ReportService } from '../src/domain/ReportService.js';
import {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
} from '../src/domain/AuthService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEMO_WEB_ROOT = path.resolve(__dirname, '..');
const MAX_BODY_BYTES = 5 * 1024 * 1024;

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
});

const NOT_FOUND_CODES = new Set([
  'BOOKING_NOT_FOUND',
  'ROOM_TYPE_NOT_FOUND',
  'RATE_PLAN_NOT_FOUND',
  'GUEST_NOT_FOUND',
  'ROOM_NOT_FOUND',
  'STAY_NOT_FOUND',
  'SEASON_NOT_FOUND',
  'SERVICE_NOT_FOUND',
  'FOLIO_NOT_FOUND',
  'API_ROUTE_NOT_FOUND',
]);

const UNAUTHORIZED_CODES = new Set(['INVALID_CREDENTIALS']);

const BAD_REQUEST_CODES = new Set([
  'INVALID_JSON',
  'INVALID_PAYLOAD',
  'INVALID_OTA_PAYLOAD',
  'UNSUPPORTED_OTA_CHANNEL',
  'INVALID_DATE_RANGE',
  'INVALID_DATETIME',
  'INVALID_MINUTES',
  'INVALID_ROOM_QUANTITY',
  'INVALID_GUEST_COUNT',
  'INVALID_PAYMENT_METHOD',
  'INVALID_SOURCE_CHANNEL',
  'GUEST_INFO_REQUIRED',
  'GUEST_NAME_REQUIRED',
  'GUEST_PHONE_REQUIRED',
  'GUEST_LIST_REQUIRED',
  'INVALID_GUEST_DATA',
  'INVALID_GUEST_IDENTITY',
  'NO_STAY_GUESTS',
  'REASON_REQUIRED',
  'SEASON_NAME_REQUIRED',
  'INVALID_MULTIPLIER',
  'INVALID_SEASON_RANGE',
  'INVALID_RATE_PLAN_INPUT',
  'INVALID_FULL_NAME',
  'INVALID_EMAIL',
  'INVALID_PHONE',
  'WEAK_PASSWORD',
  'INVALID_ID_TYPE',
  'INVALID_ID_NUMBER',
  'INVALID_AUTH_INPUT',
  'VALIDATION_ERROR',
  'INVALID_STATE',
]);

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(payload);
}

function classifyHttpError(err) {
  if (err && typeof err.statusCode === 'number') {
    return {
      statusCode: err.statusCode,
      error: {
        code: err.code || 'ERROR',
        field: err.field ?? null,
        message: err.message || 'Đã xảy ra lỗi.',
        details: err.details || {},
      },
    };
  }

  if (err instanceof DomainError) {
    let statusCode = 409;
    if (UNAUTHORIZED_CODES.has(err.code)) {
      statusCode = 401;
    } else if (NOT_FOUND_CODES.has(err.code)) {
      statusCode = 404;
    } else if (BAD_REQUEST_CODES.has(err.code)) {
      statusCode = 400;
    }
    const details = { ...(err.details || {}) };
    if (err.fieldErrors && !details.fieldErrors) {
      details.fieldErrors = err.fieldErrors;
    }
    return {
      statusCode,
      error: {
        code: err.code,
        field: err.field ?? null,
        message: err.message,
        details,
      },
    };
  }

  const msg = String(err?.message || 'Lỗi xử lý trên máy chủ.');

  // Xử lý lỗi ràng buộc SQLite
  if (err?.code === 'ERR_SQLITE_ERROR' || /constraint/i.test(msg)) {
    if (msg.includes('SEASON_OVERLAP')) {
      return {
        statusCode: 409,
        error: { code: 'SEASON_OVERLAP', field: 'startDate', message: msg, details: {} },
      };
    }
    if (msg.includes('ROOM_NOT_AVAILABLE')) {
      return {
        statusCode: 409,
        error: { code: 'ROOM_NOT_AVAILABLE', field: 'roomId', message: msg, details: {} },
      };
    }
    if (/UNIQUE constraint/i.test(msg)) {
      return {
        statusCode: 409,
        error: { code: 'UNIQUE_CONSTRAINT_VIOLATION', field: null, message: msg, details: {} },
      };
    }
    if (/CHECK constraint|FOREIGN KEY|NOT NULL/i.test(msg)) {
      return {
        statusCode: 400,
        error: { code: 'SQLITE_CONSTRAINT_ERROR', field: null, message: msg, details: {} },
      };
    }
  }

  // Lỗi từ GuestService có fieldErrors
  if (err?.fieldErrors && typeof err.fieldErrors === 'object') {
    const firstField = Object.keys(err.fieldErrors)[0] ?? null;
    return {
      statusCode: 400,
      error: {
        code: 'VALIDATION_ERROR',
        field: firstField,
        message: msg,
        details: { fieldErrors: err.fieldErrors },
      },
    };
  }

  // Phân loại lỗi plain Error từ các Domain Services (FolioService, HousekeepingService, GuestService, DateRange)
  if (/Không tìm thấy|không tồn tại/i.test(msg) && !/Mã khuyến mãi/i.test(msg)) {
    let code = 'NOT_FOUND';
    if (/hồ sơ khách/i.test(msg)) code = 'GUEST_NOT_FOUND';
    else if (/lượt lưu trú/i.test(msg)) code = 'STAY_NOT_FOUND';
    else if (/phòng/i.test(msg)) code = 'ROOM_NOT_FOUND';
    else if (/Dịch vụ/i.test(msg)) code = 'SERVICE_NOT_FOUND';
    else if (/Folio|hồ sơ thanh toán/i.test(msg)) code = 'FOLIO_NOT_FOUND';
    return {
      statusCode: 404,
      error: { code, field: null, message: msg, details: {} },
    };
  }

  if (/đã tồn tại|bị trùng/i.test(msg)) {
    return {
      statusCode: 409,
      error: { code: 'DUPLICATE_RECORD', field: 'idNumber', message: msg, details: {} },
    };
  }

  if (
    /CO_KHACH|SMD-01|hiện đang ở trạng thái|BR-12|thất bại|đã kết thúc|không thể thao tác|chưa đủ|nhỏ hơn số dư/i.test(
      msg
    )
  ) {
    return {
      statusCode: 409,
      error: { code: 'DOMAIN_CONFLICT', field: null, message: msg, details: {} },
    };
  }

  if (
    /BR-01|DateRange|không hợp lệ|phải là số|không được để trống|không được trước|State thiếu/i.test(
      msg
    )
  ) {
    return {
      statusCode: 400,
      error: { code: 'VALIDATION_ERROR', field: null, message: msg, details: {} },
    };
  }

  return {
    statusCode: 500,
    error: { code: 'INTERNAL_SERVER_ERROR', field: null, message: msg, details: {} },
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(
          new DomainError('INVALID_PAYLOAD', 'Kích thước dữ liệu gửi lên vượt quá giới hạn 5MB.')
        );
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed);
      } catch {
        reject(new DomainError('INVALID_JSON', 'Dữ liệu JSON gửi lên không đúng định dạng.'));
      }
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

function decodeSegment(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    throw new DomainError('INVALID_PAYLOAD', 'Tham số đường dẫn URL không hợp lệ.');
  }
}

function serveStaticFile(reqPath, res) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  let normalizedRel;
  if (decodedPath === '/') {
    normalizedRel = 'index.html';
  } else if (decodedPath === '/admin' || decodedPath === '/admin/') {
    normalizedRel = 'admin.html';
  } else {
    normalizedRel = decodedPath.replace(/^\/+/, '');
  }
  if (
    normalizedRel.startsWith('server/') ||
    normalizedRel.startsWith('data/') ||
    normalizedRel === 'server' ||
    normalizedRel === 'data'
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const candidatePath = path.resolve(DEMO_WEB_ROOT, normalizedRel);
  const relativeCheck = path.relative(DEMO_WEB_ROOT, candidatePath);
  if (relativeCheck.startsWith('..') || path.isAbsolute(relativeCheck)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidatePath, (statErr, stats) => {
    if (statErr) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const fileToServe = stats.isDirectory()
      ? path.join(candidatePath, 'index.html')
      : candidatePath;

    fs.readFile(fileToServe, (readErr, content) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(fileToServe).toLowerCase();
      const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': mimeType,
        'Cache-Control': 'no-cache',
      });
      res.end(content);
    });
  });
}

/**
 * Khởi tạo HTTP Server (`node:http`) gắn với SQLite database (`node:sqlite`).
 * Không tự động `.listen()` để dễ dùng trong cả test (`:memory:`) và CLI production.
 *
 * @param {Object} [options]
 * @param {string} [options.dbPath]
 * @param {number} [options.port]
 * @returns {http.Server & { db: import('node:sqlite').DatabaseSync, port: number }}
 */
export function createAppServer({ dbPath = DEFAULT_DB_PATH, port = 8080 } = {}) {
  const db = openDatabase(dbPath);
  initSchema(db);
  seedDatabaseIfEmpty(db);

  const bookingService = new BookingService();
  const complianceService = new ComplianceService();
  const stayService = new StayService({ complianceService });
  const folioService = new FolioService();
  const housekeepingService = new HousekeepingService();
  const guestService = new GuestService();
  const reportService = new ReportService();

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;
    const method = (req.method || 'GET').toUpperCase();

    if (method === 'OPTIONS' && pathname.startsWith('/api/')) {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    if (!pathname.startsWith('/api/')) {
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
      }
      serveStaticFile(pathname, res);
      return;
    }

    try {
      // 1. Health & State endpoints
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true,
          engine: 'node:sqlite',
          tables: getTableCount(db),
        });
      }

      if (method === 'GET' && pathname === '/api/state') {
        const state = loadFullStateFromDb(db);
        return sendJson(res, 200, state);
      }

      if (method === 'POST' && pathname === '/api/reset') {
        const state = resetDatabaseToSeed(db);
        return sendJson(res, 200, state);
      }

      if (method === 'PUT' && pathname === '/api/state') {
        const body = await readJsonBody(req);
        const saved = saveFullStateToDb(db, body);
        return sendJson(res, 200, saved);
      }

      // 2. Reports endpoint
      if (method === 'GET' && pathname === '/api/reports') {
        const startDate = urlObj.searchParams.get('startDate') || '2026-12-01';
        const endDate = urlObj.searchParams.get('endDate') || '2026-12-10';
        const roomTypeId = urlObj.searchParams.get('roomTypeId') || null;
        const sourceChannel = urlObj.searchParams.get('sourceChannel') || null;
        const state = loadFullStateFromDb(db);
        const report = reportService.generateReport(state, startDate, endDate, {
          roomTypeId,
          sourceChannel,
        });
        return sendJson(res, 200, report);
      }

      // Parse JSON body for write endpoints
      const body = await readJsonBody(req);

      // 2b. Customer Auth endpoints
      if (method === 'POST' && pathname === '/api/auth/register') {
        const { result, state } = executeStateMutation(db, (draft) =>
          registerCustomer(draft, body, body?.now)
        );
        return sendJson(res, 201, {
          ...result,
          currentCustomerId: state.currentCustomerId,
        });
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const { result, state } = executeStateMutation(db, (draft) =>
          loginCustomer(draft, body)
        );
        return sendJson(res, 200, {
          ...result,
          currentCustomerId: state.currentCustomerId,
        });
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const { result } = executeStateMutation(db, (draft) => logoutCustomer(draft));
        return sendJson(res, 200, result);
      }

      // 3. Bookings & OTA endpoints
      if (method === 'POST' && pathname === '/api/bookings/scan-noshow') {
        const { result } = executeStateMutation(db, (state) =>
          bookingService.scanExpiredAndNoShow(state, body?.now)
        );
        return sendJson(res, 200, result);
      }

      if (method === 'POST' && pathname === '/api/bookings') {
        const { result } = executeStateMutation(db, (state) =>
          bookingService.createBooking(state, body, body?.now)
        );
        return sendJson(res, 201, result);
      }

      if (method === 'POST' && pathname === '/api/ota/sync') {
        const { result } = executeStateMutation(db, (state) =>
          bookingService.syncFromOta(state, body, body?.now)
        );
        return sendJson(res, 201, result);
      }

      let match = /^\/api\/bookings\/([^/]+)\/confirm-deposit$/.exec(pathname);
      if (method === 'POST' && match) {
        const bookingId = decodeSegment(match[1]);
        const paymentInput =
          body?.paymentMethod !== undefined
            ? body.paymentMethod
            : body?.paymentType || body?.method
              ? body
              : body;
        const { result } = executeStateMutation(db, (state) =>
          bookingService.confirmDeposit(state, bookingId, paymentInput, body?.now)
        );
        return sendJson(res, 200, result);
      }

      match = /^\/api\/bookings\/([^/]+)\/cancel$/.exec(pathname);
      if (method === 'POST' && match) {
        const bookingId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          bookingService.cancelBooking(state, bookingId, body?.cancelDate ?? body?.now)
        );
        return sendJson(res, 200, result);
      }

      match = /^\/api\/bookings\/([^/]+)$/.exec(pathname);
      if (method === 'PUT' && match) {
        const bookingId = decodeSegment(match[1]);
        const range =
          body?.newDateRange ??
          body?.dateRange ??
          (body?.checkInDate || body?.checkOutDate
            ? { startDate: body.checkInDate, endDate: body.checkOutDate }
            : null);
        const newRoomTypeId = body?.newRoomTypeId ?? body?.roomTypeId ?? null;
        const { result } = executeStateMutation(db, (state) =>
          bookingService.modifyBooking(state, bookingId, range, newRoomTypeId, {
            roomQuantity: body?.roomQuantity,
            ratePlanId: body?.ratePlanId,
            now: body?.now,
          })
        );
        return sendJson(res, 200, result);
      }

      // 4. Stays & Residence Declaration endpoints
      if (method === 'POST' && pathname === '/api/stays/check-in') {
        const { result } = executeStateMutation(db, (state) =>
          stayService.checkIn(
            state,
            body?.bookingId,
            body?.roomId,
            body?.guestList ?? body?.guests ?? null,
            body?.now,
            {
              allowUpgrade: Boolean(body?.allowUpgrade),
              autoDeclareResidence: Boolean(body?.autoDeclareResidence),
            }
          )
        );
        return sendJson(res, 201, result);
      }

      match = /^\/api\/stays\/([^/]+)\/change-room$/.exec(pathname);
      if (method === 'POST' && match) {
        const stayId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          stayService.changeRoom(state, stayId, body?.newRoomId, body?.reason, body?.now)
        );
        return sendJson(res, 200, result);
      }

      match = /^\/api\/stays\/([^/]+)\/declare-residence$/.exec(pathname);
      if (method === 'POST' && match) {
        const stayId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          complianceService.declareResidence(state, stayId, body?.now, {
            simulateFailure: Boolean(body?.simulateFailure),
            forceResend: Boolean(body?.forceResend),
          })
        );
        return sendJson(res, 200, result);
      }

      // 5. Folios & Check-out endpoints
      match = /^\/api\/folios\/([^/]+)\/charges$/.exec(pathname);
      if (method === 'POST' && match) {
        const stayId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          folioService.addServiceCharge(
            state,
            stayId,
            body?.serviceId,
            body?.quantity,
            body?.note ?? '',
            body?.now ?? null
          )
        );
        return sendJson(res, 201, result);
      }

      match = /^\/api\/folios\/([^/]+)\/checkout$/.exec(pathname);
      if (method === 'POST' && match) {
        const stayId = decodeSegment(match[1]);
        const paymentOptions = {
          ...(body?.paymentOptions && typeof body.paymentOptions === 'object'
            ? body.paymentOptions
            : {}),
        };
        for (const optKey of [
          'receivedAmount',
          'paidAmount',
          'cardBrand',
          'maskedCardNumber',
          'authCode',
          'bankCode',
          'accountNumber',
          'qrReference',
          'cashierName',
          'simulatePaymentFailure',
        ]) {
          if (body?.[optKey] !== undefined && paymentOptions[optKey] === undefined) {
            paymentOptions[optKey] = body[optKey];
          }
        }
        const { result } = executeStateMutation(db, (state) =>
          folioService.checkOut(
            state,
            stayId,
            body?.paymentMethod,
            body?.checkOutDateTime ?? body?.now ?? null,
            paymentOptions
          )
        );
        return sendJson(res, 200, result);
      }

      // 6. Housekeeping / Room Status endpoints
      match = /^\/api\/rooms\/([^/]+)\/status$/.exec(pathname);
      if (method === 'POST' && match) {
        const roomId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          housekeepingService.changeRoomStatus(
            state,
            roomId,
            body?.newStatus ?? body?.status,
            body?.note ?? '',
            body?.staffName ?? 'Nguyễn Hoài Quân',
            body?.now ?? null
          )
        );
        return sendJson(res, 200, result);
      }

      // 7. Guests endpoints
      if (method === 'POST' && pathname === '/api/guests') {
        const { result } = executeStateMutation(db, (state) =>
          guestService.createGuest(state, body)
        );
        return sendJson(res, 201, { guest: result });
      }

      match = /^\/api\/guests\/([^/]+)$/.exec(pathname);
      if (method === 'PUT' && match) {
        const guestId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) =>
          guestService.updateGuest(state, guestId, body)
        );
        return sendJson(res, 200, { guest: result });
      }

      // 8. Seasons & RatePlans endpoints
      if (method === 'POST' && pathname === '/api/seasons') {
        const { result } = executeStateMutation(db, (state) => {
          const name = String(body?.name ?? '').trim();
          if (!name) {
            throw new DomainError(
              'SEASON_NAME_REQUIRED',
              'Vui lòng nhập tên mùa giá trước khi lưu.',
              { field: 'name' }
            );
          }

          const priceMultiplier = Number(body?.priceMultiplier);
          if (!Number.isFinite(priceMultiplier) || priceMultiplier <= 0) {
            throw new DomainError(
              'INVALID_MULTIPLIER',
              'Hệ số giá (priceMultiplier) phải là số dương lớn hơn 0.',
              { field: 'priceMultiplier' }
            );
          }

          let range;
          try {
            range = new DateRange(body?.startDate, body?.endDate);
          } catch (err) {
            throw new DomainError('INVALID_SEASON_RANGE', err.message, { field: 'startDate' });
          }

          const engine = new PricingEngine({ seasons: state.seasons || [] });
          const overlapCheck = engine.validateSeasonNoOverlap(
            { name, startDate: range.startDate, endDate: range.endDate, priceMultiplier },
            state.seasons || []
          );
          if (!overlapCheck.valid) {
            throw new DomainError('SEASON_OVERLAP', overlapCheck.message, {
              field: 'startDate',
              details: { conflicts: overlapCheck.conflicts },
            });
          }

          const seasonId = body?.seasonId
            ? String(body.seasonId).trim()
            : nextEntityId(state.seasons, 'SEA', 'seasonId', 3);

          const season = {
            seasonId,
            name,
            startDate: range.startDate,
            endDate: range.endDate,
            priceMultiplier,
          };
          state.seasons.push(season);
          return season;
        });
        return sendJson(res, 201, { season: result });
      }

      match = /^\/api\/seasons\/([^/]+)$/.exec(pathname);
      if (method === 'DELETE' && match) {
        const seasonId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) => {
          const idx = (state.seasons || []).findIndex((s) => s.seasonId === seasonId);
          if (idx === -1) {
            throw new DomainError(
              'SEASON_NOT_FOUND',
              `Không tìm thấy mùa giá "${seasonId}".`,
              { field: 'seasonId' }
            );
          }
          const [removed] = state.seasons.splice(idx, 1);
          return removed;
        });
        return sendJson(res, 200, { deleted: result });
      }

      match = /^\/api\/rate-plans\/([^/]+)$/.exec(pathname);
      if (method === 'PUT' && match) {
        const ratePlanId = decodeSegment(match[1]);
        const { result } = executeStateMutation(db, (state) => {
          const plan = (state.ratePlans || []).find((rp) => rp.ratePlanId === ratePlanId);
          if (!plan) {
            throw new DomainError(
              'RATE_PLAN_NOT_FOUND',
              `Không tìm thấy gói giá "${ratePlanId}".`,
              { field: 'ratePlanId' }
            );
          }

          if (body?.weekendMultiplier !== undefined) {
            const mult = Number(body.weekendMultiplier);
            if (!Number.isFinite(mult) || mult <= 0) {
              throw new DomainError(
                'INVALID_MULTIPLIER',
                'Hệ số cuối tuần (weekendMultiplier) phải là số dương > 0.',
                { field: 'weekendMultiplier' }
              );
            }
            plan.weekendMultiplier = Math.round(mult * 100) / 100;
          }
          if (body?.depositPercent !== undefined) {
            const dep = Number(body.depositPercent);
            if (!Number.isFinite(dep) || dep < 0 || dep > 100) {
              throw new DomainError(
                'INVALID_RATE_PLAN_INPUT',
                'Tỷ lệ đặt cọc phải nằm trong khoảng 0..100%.',
                { field: 'depositPercent' }
              );
            }
            plan.depositPercent = Math.round(dep * 100) / 100;
          }
          if (body?.isRefundable !== undefined) {
            plan.isRefundable = Boolean(body.isRefundable);
          }
          if (body?.name !== undefined && String(body.name).trim()) {
            plan.name = String(body.name).trim();
          }
          return plan;
        });
        return sendJson(res, 200, { ratePlan: result });
      }

      return sendJson(res, 404, {
        error: {
          code: 'API_ROUTE_NOT_FOUND',
          field: null,
          message: `Không tìm thấy API endpoint ${method} ${pathname}.`,
          details: {},
        },
      });
    } catch (err) {
      const { statusCode, error } = classifyHttpError(err);
      return sendJson(res, statusCode, { error });
    }
  });

  server.db = db;
  server.port = port;
  server.on('close', () => {
    try {
      db.close();
    } catch {
      // Bỏ qua nếu DB đã đóng
    }
  });

  return server;
}

function isExecutedDirectly() {
  if (!process.argv[1]) return false;
  try {
    const entryPath = fs.realpathSync(process.argv[1]);
    const selfPath = fs.realpathSync(__filename);
    return entryPath === selfPath;
  } catch {
    return path.resolve(process.argv[1]) === path.resolve(__filename);
  }
}

if (isExecutedDirectly()) {
  const port = Number(process.env.PORT || 8080);
  const dbPath = process.env.HOTEL_DB_PATH || DEFAULT_DB_PATH;
  const server = createAppServer({ dbPath, port });

  server.listen(port, () => {
    const addr = server.address();
    const actualPort = typeof addr === 'object' && addr ? addr.port : port;
    console.log(
      `[SGU Hotel PMS] Full-Stack SQLite Backend đang chạy tại http://localhost:${actualPort}`
    );
    console.log(`  • Trang Khách (Website Đặt phòng): http://localhost:${actualPort}/`);
    console.log(`  • Cổng Quản lý & Vận hành (Admin): http://localhost:${actualPort}/admin`);
    console.log(`[SGU Hotel PMS] SQLite DB: ${dbPath} (17 bảng, node:sqlite)`);
  });
}
