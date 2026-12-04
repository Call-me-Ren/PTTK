/**
 * AuthModal.js — Hộp thoại Đăng nhập / Đăng ký & điều khiển phiên Khách hàng dùng chung
 * cho cả Trang Khách (index.html / guest-app.js) và Trang Quản lý (admin.html / main.js).
 */

import {
  getCurrentCustomer,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from '../domain/AuthService.js';

/**
 * Cập nhật cụm nút Đăng nhập / Đăng ký hoặc Xin chào + Đăng xuất trên Topbar.
 * @param {HTMLElement | null} authControlsEl
 * @param {Object} state
 * @param {Object} ui
 */
export function renderHeaderAuthControls(authControlsEl, state, ui) {
  if (!authControlsEl) return;
  const current = getCurrentCustomer(state);
  if (current) {
    const displayName = current.guest?.fullName || current.account.email;
    const tooltip = `${displayName} (${current.account.email} • ${current.account.phone})`;
    authControlsEl.innerHTML = `
      <span class="auth-user-badge" title="${ui.escapeHtml(tooltip)}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <span class="auth-user-badge-text">Xin chào, <strong>${ui.escapeHtml(displayName)}</strong></span>
      </span>
      <button type="button" id="btn-customer-logout" class="btn btn-outline btn-xs">Đăng xuất</button>
    `;
    return;
  }

  authControlsEl.innerHTML = `
    <button type="button" id="btn-open-login" class="btn btn-outline btn-xs">Đăng nhập</button>
    <button type="button" id="btn-open-register" class="btn btn-primary btn-xs">Đăng ký</button>
  `;
}

/**
 * Thực hiện đăng xuất khách hàng qua Backend SQLite (nếu đang kết nối) hoặc LocalStorage.
 * @param {Object} options
 */
export async function performCustomerLogout({ localStore, ui, onAfterLogout }) {
  let nextState;
  if (localStore.isBackendMode()) {
    try {
      const { state } = await localStore.authBackend('/api/auth/logout', {});
      nextState = state;
    } catch (err) {
      ui.showToast(err.message, 'error', { title: 'Lỗi đăng xuất' });
      return null;
    }
  } else {
    const { state } = localStore.update((draft) => logoutCustomer(draft));
    nextState = state;
  }

  if (typeof onAfterLogout === 'function') {
    onAfterLogout(nextState);
  }
  ui.showToast('Bạn đã đăng xuất tài khoản khách hàng.', 'info', {
    title: 'Đăng xuất thành công',
  });
  return nextState;
}

/**
 * Mở Modal Đăng nhập / Đăng ký tài khoản khách hàng (giữ nguyên dữ liệu nhập khi có lỗi).
 * @param {Object} options
 */
export function openCustomerAuthModal({
  initialMode = 'login',
  localStore,
  ui,
  getNow,
  onAfterAuth,
}) {
  let activeTab = initialMode === 'register' ? 'register' : 'login';

  const formDraft = {
    login: { identifier: '', password: '' },
    register: {
      fullName: '',
      phone: '',
      email: '',
      password: '',
      idType: 'CCCD',
      idNumber: '',
      nationality: 'Việt Nam',
    },
  };

  const renderBodyHtml = () => {
    const isLogin = activeTab === 'login';
    const tabsHtml = `
      <div class="auth-modal-tabs" role="tablist">
        <button type="button" class="auth-tab-btn ${isLogin ? 'is-active' : ''}" data-auth-tab="login" role="tab" aria-selected="${isLogin}">
          Đăng nhập
        </button>
        <button type="button" class="auth-tab-btn ${!isLogin ? 'is-active' : ''}" data-auth-tab="register" role="tab" aria-selected="${!isLogin}">
          Đăng ký tài khoản mới
        </button>
      </div>
      <div id="auth-modal-error-banner" hidden></div>
    `;

    if (isLogin) {
      return `
        ${tabsHtml}
        <form id="auth-login-form" autocomplete="off" novalidate>
          <div class="form-group">
            <label class="form-label" for="auth-login-identifier">Email hoặc Số điện thoại <span class="required-mark">*</span></label>
            <input
              type="text"
              id="auth-login-identifier"
              name="guest_login_identifier"
              class="form-control"
              data-field="identifier"
              data-autofill-guard="true"
              placeholder="VD: minh.nguyen@example.com hoặc 0901234567"
              value="${ui.escapeHtml(formDraft.login.identifier)}"
              autocomplete="off"
              data-lpignore="true"
              data-form-type="other"
              readonly
            >
            <div class="field-error" data-field-error="identifier"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-login-password">Mật khẩu <span class="required-mark">*</span></label>
            <input
              type="password"
              id="auth-login-password"
              name="guest_login_secret"
              class="form-control"
              data-field="password"
              data-autofill-guard="true"
              placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
              value="${ui.escapeHtml(formDraft.login.password)}"
              autocomplete="new-password"
              data-lpignore="true"
              data-form-type="other"
              readonly
            >
            <div class="field-error" data-field-error="password"></div>
          </div>

          <div class="auth-demo-box">
            <div class="auth-demo-box-header">
              <span><strong>Tài khoản khách mẫu để kiểm thử nhanh:</strong></span>
              <button type="button" id="btn-fill-demo-account" class="btn btn-outline btn-xs">
                Điền nhanh TK mẫu (minh.nguyen@example.com)
              </button>
            </div>
            <div class="auth-demo-hint">
              TK 1: <span class="mono">minh.nguyen@example.com</span> / <span class="mono">123456</span> (G-01) &bull;
              TK 2: <span class="mono">lan.tran@example.com</span> / <span class="mono">123456</span> (G-02)
            </div>
          </div>
        </form>
      `;
    }

    return `
      ${tabsHtml}
      <form id="auth-register-form" class="form-grid" autocomplete="off" novalidate>
        <div class="form-group">
          <label class="form-label" for="auth-reg-fullname">Họ và tên <span class="required-mark">*</span></label>
          <input
            type="text"
            id="auth-reg-fullname"
            class="form-control"
            data-field="fullName"
            placeholder="VD: Nguyễn Minh Khôi"
            value="${ui.escapeHtml(formDraft.register.fullName)}"
            autocomplete="off"
          >
          <div class="field-error" data-field-error="fullName"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="auth-reg-phone">Số điện thoại (&ge; 9 số) <span class="required-mark">*</span></label>
          <input
            type="tel"
            id="auth-reg-phone"
            class="form-control"
            data-field="phone"
            placeholder="VD: 0909112233"
            value="${ui.escapeHtml(formDraft.register.phone)}"
            autocomplete="off"
          >
          <div class="field-error" data-field-error="phone"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="auth-reg-email">Email <span class="required-mark">*</span></label>
          <input
            type="email"
            id="auth-reg-email"
            name="guest_register_email"
            class="form-control"
            data-field="email"
            data-autofill-guard="true"
            placeholder="VD: khoi.nguyen@example.com"
            value="${ui.escapeHtml(formDraft.register.email)}"
            autocomplete="off"
            data-lpignore="true"
            readonly
          >
          <div class="field-error" data-field-error="email"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="auth-reg-password">Mật khẩu (&ge; 6 ký tự) <span class="required-mark">*</span></label>
          <input
            type="password"
            id="auth-reg-password"
            name="guest_register_secret"
            class="form-control"
            data-field="password"
            data-autofill-guard="true"
            placeholder="Tối thiểu 6 ký tự"
            value="${ui.escapeHtml(formDraft.register.password)}"
            autocomplete="new-password"
            data-lpignore="true"
            readonly
          >
          <div class="field-error" data-field-error="password"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="auth-reg-idtype">Loại giấy tờ</label>
          <select id="auth-reg-idtype" class="form-select" data-field="idType">
            <option value="CCCD" ${formDraft.register.idType === 'CCCD' ? 'selected' : ''}>CCCD (12 số)</option>
            <option value="PASSPORT" ${formDraft.register.idType === 'PASSPORT' ? 'selected' : ''}>Hộ chiếu (Passport)</option>
          </select>
          <div class="field-error" data-field-error="idType"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="auth-reg-idnumber">Số CCCD / Hộ chiếu</label>
          <input
            type="text"
            id="auth-reg-idnumber"
            class="form-control"
            data-field="idNumber"
            placeholder="Không bắt buộc ngay (VD: 079201001122)"
            value="${ui.escapeHtml(formDraft.register.idNumber)}"
          >
          <div class="field-error" data-field-error="idNumber"></div>
        </div>

        <div class="form-group is-full">
          <label class="form-label" for="auth-reg-nationality">Quốc tịch</label>
          <input
            type="text"
            id="auth-reg-nationality"
            class="form-control"
            data-field="nationality"
            placeholder="VD: Việt Nam"
            value="${ui.escapeHtml(formDraft.register.nationality)}"
          >
          <div class="field-error" data-field-error="nationality"></div>
        </div>
      </form>
    `;
  };

  const syncDraftFromModal = (modalEl) => {
    if (activeTab === 'login') {
      const idEl = modalEl.querySelector('#auth-login-identifier');
      const pwEl = modalEl.querySelector('#auth-login-password');
      if (idEl) formDraft.login.identifier = idEl.value;
      if (pwEl) formDraft.login.password = pwEl.value;
    } else {
      const read = (sel) => modalEl.querySelector(sel)?.value ?? '';
      if (modalEl.querySelector('#auth-reg-fullname')) {
        formDraft.register.fullName = read('#auth-reg-fullname');
        formDraft.register.phone = read('#auth-reg-phone');
        formDraft.register.email = read('#auth-reg-email');
        formDraft.register.password = read('#auth-reg-password');
        formDraft.register.idType = read('#auth-reg-idtype') || 'CCCD';
        formDraft.register.idNumber = read('#auth-reg-idnumber');
        formDraft.register.nationality = read('#auth-reg-nationality') || 'Việt Nam';
      }
    }
  };

  ui.openModal({
    title: activeTab === 'login' ? 'Đăng nhập Tài khoản Khách' : 'Đăng ký Tài khoản Khách hàng',
    contentHtml: renderBodyHtml(),
    footerHtml: `
      <button type="button" class="btn btn-outline" id="btn-auth-cancel">Đóng</button>
      <button type="button" class="btn btn-primary" id="btn-auth-submit">
        ${activeTab === 'login' ? 'Đăng nhập' : 'Đăng ký ngay'}
      </button>
    `,
    onMount(modalEl, close) {
      const titleEl = modalEl.querySelector('#pms-modal-title');
      const bodyEl = modalEl.querySelector('.modal-body');
      const submitBtn = modalEl.querySelector('#btn-auth-submit');
      const cancelBtn = modalEl.querySelector('#btn-auth-cancel');

      const handleAuthSubmit = async () => {
        const bannerEl = modalEl.querySelector('#auth-modal-error-banner');
        syncDraftFromModal(modalEl);
        ui.clearFieldErrors(modalEl);
        ui.clearErrorBanner(bannerEl);

        if (submitBtn) submitBtn.disabled = true;
        try {
          let authResult = null;
          let nextState = null;

          if (activeTab === 'login') {
            const credentials = {
              identifier: formDraft.login.identifier,
              password: formDraft.login.password,
            };
            if (localStore.isBackendMode()) {
              const res = await localStore.authBackend('/api/auth/login', credentials);
              nextState = res.state;
              authResult = res.data;
            } else {
              const res = localStore.update((draft) => loginCustomer(draft, credentials));
              nextState = res.state;
              authResult = res.result;
            }
          } else {
            const nowStr = typeof getNow === 'function' ? getNow() : undefined;
            const regPayload = {
              fullName: formDraft.register.fullName,
              phone: formDraft.register.phone,
              email: formDraft.register.email,
              password: formDraft.register.password,
              idType: formDraft.register.idType,
              idNumber: formDraft.register.idNumber,
              nationality: formDraft.register.nationality,
            };
            if (localStore.isBackendMode()) {
              const res = await localStore.authBackend('/api/auth/register', {
                ...regPayload,
                now: nowStr,
              });
              nextState = res.state;
              authResult = res.data;
            } else {
              const res = localStore.update((draft) =>
                registerCustomer(draft, regPayload, nowStr)
              );
              nextState = res.state;
              authResult = res.result;
            }
          }

          close();
          if (typeof onAfterAuth === 'function') {
            onAfterAuth(nextState, authResult, activeTab);
          }

          const welcomeName = authResult?.guest?.fullName || authResult?.account?.email || '';
          ui.showToast(
            activeTab === 'login'
              ? `Xin chào ${welcomeName}! Thông tin của bạn sẽ được tự động điền khi đặt phòng.`
              : `Đăng ký tài khoản thành công cho ${welcomeName}!`,
            'success',
            { title: activeTab === 'login' ? 'Đăng nhập thành công' : 'Đăng ký thành công' }
          );
        } catch (err) {
          ui.applyDomainError(modalEl, bannerEl, err);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      };

      const bindModalEvents = () => {
        const bannerEl = modalEl.querySelector('#auth-modal-error-banner');

        modalEl.querySelectorAll('[data-autofill-guard="true"]').forEach((inputEl) => {
          const unlockInput = () => {
            if (inputEl.hasAttribute('readonly')) {
              inputEl.removeAttribute('readonly');
            }
          };
          inputEl.addEventListener('pointerdown', unlockInput, { once: true });
          inputEl.addEventListener('focus', unlockInput, { once: true });
          inputEl.addEventListener('keydown', unlockInput, { once: true });
        });

        modalEl.querySelectorAll('[data-auth-tab]').forEach((tabBtn) => {
          tabBtn.addEventListener('click', () => {
            const nextTab = tabBtn.getAttribute('data-auth-tab');
            if (!nextTab || nextTab === activeTab) return;
            syncDraftFromModal(modalEl);
            activeTab = nextTab;
            if (titleEl) {
              titleEl.textContent =
                activeTab === 'login'
                  ? 'Đăng nhập Tài khoản Khách'
                  : 'Đăng ký Tài khoản Khách hàng';
            }
            if (submitBtn) {
              submitBtn.textContent = activeTab === 'login' ? 'Đăng nhập' : 'Đăng ký ngay';
            }
            if (bodyEl) {
              bodyEl.innerHTML = renderBodyHtml();
              bindModalEvents();
            }
          });
        });

        const fillDemoBtn = modalEl.querySelector('#btn-fill-demo-account');
        if (fillDemoBtn) {
          fillDemoBtn.addEventListener('click', () => {
            const idInput = modalEl.querySelector('#auth-login-identifier');
            const pwInput = modalEl.querySelector('#auth-login-password');
            if (idInput) {
              idInput.removeAttribute('readonly');
              idInput.value = 'minh.nguyen@example.com';
            }
            if (pwInput) {
              pwInput.removeAttribute('readonly');
              pwInput.value = '123456';
            }
            formDraft.login.identifier = 'minh.nguyen@example.com';
            formDraft.login.password = '123456';
            ui.clearFieldErrors(modalEl);
            ui.clearErrorBanner(bannerEl);
          });
        }

        const loginForm = modalEl.querySelector('#auth-login-form');
        if (loginForm) {
          loginForm.addEventListener('submit', (ev) => {
            ev.preventDefault();
            handleAuthSubmit();
          });
        }

        const registerForm = modalEl.querySelector('#auth-register-form');
        if (registerForm) {
          registerForm.addEventListener('submit', (ev) => {
            ev.preventDefault();
            handleAuthSubmit();
          });
        }
      };

      if (cancelBtn) {
        cancelBtn.addEventListener('click', close);
      }
      if (submitBtn) {
        submitBtn.addEventListener('click', handleAuthSubmit);
      }

      bindModalEvents();
    },
  });
}
