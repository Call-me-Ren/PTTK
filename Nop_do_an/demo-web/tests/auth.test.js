import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createSeedData } from '../src/domain/SeedData.js';
import {
  getCurrentCustomer,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from '../src/domain/AuthService.js';
import { LocalStore } from '../src/store/LocalStore.js';
import { createAppServer } from '../server/server.js';

async function startTestServer() {
  const server = createAppServer({ dbPath: ':memory:', port: 0 });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    server,
    baseUrl,
    async close() {
      await new Promise((resolve) => server.close(resolve));
    },
  };
}

async function apiRequest(baseUrl, method, path, body = undefined) {
  const options = {
    method,
    headers: { Accept: 'application/json' },
  };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, data: json };
}

describe('AuthService — Đăng ký, Đăng nhập & Quản lý phiên Khách hàng (Domain thuần)', () => {
  it('SeedData có 2 tài khoản mẫu gắn với G-01 và G-02, mặc định chưa đăng nhập', () => {
    const state = createSeedData();
    assert.equal(state.currentCustomerId, null);
    assert.equal(state.customerAccounts.length, 2);

    const acc1 = state.customerAccounts.find((a) => a.email === 'minh.nguyen@example.com');
    const acc2 = state.customerAccounts.find((a) => a.email === 'lan.tran@example.com');
    assert.ok(acc1);
    assert.ok(acc2);
    assert.equal(acc1.guestId, 'G-01');
    assert.equal(acc2.guestId, 'G-02');
    assert.notEqual(acc1.passwordHash, '123456');
    assert.equal(getCurrentCustomer(state), null);
  });

  it('registerCustomer() tạo mới Guest + CustomerAccount, tự đăng nhập và liên kết Guest chưa có tài khoản', () => {
    const state = createSeedData();
    const guestCountBefore = state.guests.length;

    const res1 = registerCustomer(
      state,
      {
        fullName: 'Đặng Minh Khôi',
        email: 'Khoi.Dang@Example.com',
        phone: '0909 888 777',
        password: 'password123',
        idType: 'CCCD',
        idNumber: '079201009988',
        nationality: 'Việt Nam',
      },
      '2026-12-03T10:00:00'
    );

    assert.equal(state.guests.length, guestCountBefore + 1);
    assert.equal(state.customerAccounts.length, 3);
    assert.equal(state.currentCustomerId, res1.account.accountId);
    assert.equal(res1.account.email, 'khoi.dang@example.com');
    assert.equal(res1.account.phone, '0909888777');
    assert.equal(res1.account.passwordHash, undefined);
    assert.equal(res1.guest.fullName, 'Đặng Minh Khôi');
    assert.equal(res1.guest.idNumber, '079201009988');

    const current = getCurrentCustomer(state);
    assert.ok(current);
    assert.equal(current.account.accountId, res1.account.accountId);
    assert.equal(current.guest.guestId, res1.guest.guestId);

    // Liên kết hồ sơ G-05 (Phạm Minh Thư) đã tồn tại trong SeedData chưa có tài khoản
    const guestCountMid = state.guests.length;
    const res2 = registerCustomer(
      state,
      {
        fullName: 'Phạm Minh Thư',
        email: 'thu.pham@example.com',
        phone: '0938112233',
        password: 'secret123',
      },
      '2026-12-03T10:10:00'
    );
    assert.equal(state.guests.length, guestCountMid);
    assert.equal(res2.guest.guestId, 'G-05');
    assert.equal(state.currentCustomerId, res2.account.accountId);
  });

  it('registerCustomer() kiểm tra hợp lệ các trường và chặn trùng email / số điện thoại', () => {
    const state = createSeedData();

    // Họ tên < 2 ký tự
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'A',
          email: 'a@example.com',
          phone: '0901112233',
          password: '123456',
        }),
      (err) => err.code === 'INVALID_FULL_NAME' && err.field === 'fullName'
    );

    // Email sai định dạng
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'Nguyễn Văn B',
          email: 'khong-hop-le',
          phone: '0901112233',
          password: '123456',
        }),
      (err) => err.code === 'INVALID_EMAIL' && err.field === 'email'
    );

    // Số điện thoại < 9 số
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'Nguyễn Văn B',
          email: 'b@example.com',
          phone: '09012345',
          password: '123456',
        }),
      (err) => err.code === 'INVALID_PHONE' && err.field === 'phone'
    );

    // Mật khẩu < 6 ký tự
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'Nguyễn Văn B',
          email: 'b@example.com',
          phone: '0901112233',
          password: '12345',
        }),
      (err) => err.code === 'WEAK_PASSWORD' && err.field === 'password'
    );

    // Trùng email với ACC-01 (không phân biệt hoa thường)
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'Người Trùng Email',
          email: 'MINH.NGUYEN@EXAMPLE.COM',
          phone: '0999888777',
          password: '123456',
        }),
      (err) => err.code === 'DUPLICATE_EMAIL' && err.field === 'email'
    );

    // Trùng SĐT với ACC-02 (dù có khoảng trắng)
    assert.throws(
      () =>
        registerCustomer(state, {
          fullName: 'Người Trùng SĐT',
          email: 'khac@example.com',
          phone: '0912 345 678',
          password: '123456',
        }),
      (err) => err.code === 'DUPLICATE_PHONE' && err.field === 'phone'
    );
  });

  it('loginCustomer() đăng nhập bằng email (không phân biệt hoa thường) hoặc SĐT, từ chối sai thông tin & logoutCustomer()', () => {
    const state = createSeedData();

    // 1. Sai mật khẩu -> INVALID_CREDENTIALS
    assert.throws(
      () =>
        loginCustomer(state, {
          identifier: 'minh.nguyen@example.com',
          password: 'wrong-password',
        }),
      (err) => err.code === 'INVALID_CREDENTIALS'
    );
    assert.equal(state.currentCustomerId, null);

    // 2. Tài khoản không tồn tại -> INVALID_CREDENTIALS
    assert.throws(
      () =>
        loginCustomer(state, {
          identifier: 'notfound@example.com',
          password: '123456',
        }),
      (err) => err.code === 'INVALID_CREDENTIALS'
    );

    // 3. Đăng nhập đúng bằng email viết hoa hỗn hợp
    const loginByEmail = loginCustomer(state, {
      identifier: '  MINH.NGUYEN@Example.COM ',
      password: '123456',
    });
    assert.equal(state.currentCustomerId, 'ACC-01');
    assert.equal(loginByEmail.account.accountId, 'ACC-01');
    assert.equal(loginByEmail.guest.guestId, 'G-01');
    assert.equal(loginByEmail.account.passwordHash, undefined);
    assert.equal(getCurrentCustomer(state).guest.fullName, 'Nguyễn Văn An');

    // 4. Đăng xuất
    logoutCustomer(state);
    assert.equal(state.currentCustomerId, null);
    assert.equal(getCurrentCustomer(state), null);

    // 5. Đăng nhập bằng SĐT của ACC-02
    const loginByPhone = loginCustomer(state, {
      identifier: '0912 345 678',
      password: '123456',
    });
    assert.equal(state.currentCustomerId, 'ACC-02');
    assert.equal(loginByPhone.guest.guestId, 'G-02');
  });
});

describe('Auth REST API (/api/auth/register, /api/auth/login, /api/auth/logout) trên SQLite', () => {
  it('xử lý đầy đủ 201 / 400 / 409 khi đăng ký, 200 / 401 khi đăng nhập, 200 khi đăng xuất và lưu bền vững vào SQLite', async () => {
    const app = await startTestServer();
    try {
      // 1. Đăng ký thiếu/mật khẩu ngắn -> 400 Bad Request
      const badReg = await apiRequest(app.baseUrl, 'POST', '/api/auth/register', {
        fullName: 'Lê An',
        email: 'an.le@example.com',
        phone: '0908777666',
        password: '123',
      });
      assert.equal(badReg.status, 400);
      assert.equal(badReg.data.error.code, 'WEAK_PASSWORD');
      assert.equal(badReg.data.error.field, 'password');

      // 2. Đăng ký trùng email mẫu -> 409 Conflict
      const dupEmail = await apiRequest(app.baseUrl, 'POST', '/api/auth/register', {
        fullName: 'Trùng Email',
        email: 'minh.nguyen@example.com',
        phone: '0908777666',
        password: 'password123',
      });
      assert.equal(dupEmail.status, 409);
      assert.equal(dupEmail.data.error.code, 'DUPLICATE_EMAIL');

      // 3. Đăng ký trùng SĐT mẫu -> 409 Conflict
      const dupPhone = await apiRequest(app.baseUrl, 'POST', '/api/auth/register', {
        fullName: 'Trùng SĐT',
        email: 'khach.moi@example.com',
        phone: '0912345678',
        password: 'password123',
      });
      assert.equal(dupPhone.status, 409);
      assert.equal(dupPhone.data.error.code, 'DUPLICATE_PHONE');

      // 4. Đăng ký hợp lệ -> 201 Created, tự đăng nhập và lưu SQLite
      const okReg = await apiRequest(app.baseUrl, 'POST', '/api/auth/register', {
        fullName: 'Võ Minh Tuấn',
        email: 'tuan.vo@example.com',
        phone: '0908777666',
        password: 'password123',
        idType: 'CCCD',
        idNumber: '079200077788',
        nationality: 'Việt Nam',
        now: '2026-12-03T11:00:00',
      });
      assert.equal(okReg.status, 201);
      assert.equal(okReg.data.account.email, 'tuan.vo@example.com');
      assert.equal(okReg.data.account.passwordHash, undefined);
      assert.equal(okReg.data.guest.fullName, 'Võ Minh Tuấn');
      assert.equal(okReg.data.currentCustomerId, okReg.data.account.accountId);

      const stateAfterReg = await apiRequest(app.baseUrl, 'GET', '/api/state');
      assert.equal(stateAfterReg.status, 200);
      assert.equal(stateAfterReg.data.currentCustomerId, okReg.data.account.accountId);
      assert.ok(
        stateAfterReg.data.customerAccounts.some((a) => a.email === 'tuan.vo@example.com')
      );

      // 5. Đăng xuất -> 200 OK
      const logoutRes = await apiRequest(app.baseUrl, 'POST', '/api/auth/logout', {});
      assert.equal(logoutRes.status, 200);
      assert.equal(logoutRes.data.currentCustomerId, null);

      const stateAfterLogout = await apiRequest(app.baseUrl, 'GET', '/api/state');
      assert.equal(stateAfterLogout.data.currentCustomerId, null);

      // 6. Đăng nhập sai mật khẩu -> 401 Unauthorized
      const badLogin = await apiRequest(app.baseUrl, 'POST', '/api/auth/login', {
        identifier: 'tuan.vo@example.com',
        password: 'sai-mat-khau',
      });
      assert.equal(badLogin.status, 401);
      assert.equal(badLogin.data.error.code, 'INVALID_CREDENTIALS');

      // 7. Đăng nhập đúng tài khoản vừa đăng ký -> 200 OK
      const okLogin = await apiRequest(app.baseUrl, 'POST', '/api/auth/login', {
        identifier: '0908777666',
        password: 'password123',
      });
      assert.equal(okLogin.status, 200);
      assert.equal(okLogin.data.account.email, 'tuan.vo@example.com');
      assert.equal(okLogin.data.currentCustomerId, okReg.data.account.accountId);

      // 8. Kiểm tra LocalStore.authBackend() đồng bộ trực tiếp với SQLite Backend
      const store = new LocalStore({
        storageKey: 'test_auth_localstore_key',
        apiBase: app.baseUrl,
      });
      store.clear();
      await store.loadFromBackend();
      const loginViaStore = await store.authBackend('/api/auth/login', {
        identifier: 'minh.nguyen@example.com',
        password: '123456',
      });
      assert.equal(loginViaStore.data.account.accountId, 'ACC-01');
      assert.equal(loginViaStore.state.currentCustomerId, 'ACC-01');
      store.clear();
    } finally {
      await app.close();
    }
  });
});
