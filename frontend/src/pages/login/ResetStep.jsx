import PasswordInput, { PasswordMatchHint, passwordsMismatch } from "../../components/PasswordInput";
import PasswordChecklist, { isPasswordValid } from "../../components/PasswordChecklist";

/** Tách từ LoginPage.jsx (P3-11). */
export default function ResetStep({ backToLogin, confirmPassword, loading, newPassword, resetCode, setConfirmPassword, setNewPassword, setResetCode, setStep, username }) {
  return (
    <>
      <div className="space-y-3 text-center">
        <div className="w-16 h-16 bg-secondary-container text-on-secondary-container rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-3xl">key</span>
        </div>
        <h2 className="text-xl font-semibold text-primary leading-none">Đặt lại mật khẩu</h2>
        <p className="text-xs text-outline font-medium leading-relaxed">
          Nhập mã 6 chữ số trong email và mật khẩu mới cho tài khoản <strong className="text-on-surface">{username}</strong>.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="resetstep-input-18" className="block text-xs font-semibold text-outline ml-2 mb-1">Mã xác nhận (6 chữ số)</label>
        <input id="resetstep-input-18"
          className="w-full text-center text-2xl font-semibold py-3 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 focus:bg-surface-container-lowest rounded-xl transition-all duration-300 outline-none"
          value={resetCode}
          onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          autoFocus
          required
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="resetstep-input-32" className="block text-xs font-semibold text-outline ml-2 mb-1">Mật khẩu mới</label>
        <PasswordInput id="resetstep-input-32"
          className="w-full pl-4 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 focus:bg-surface-container-lowest rounded-xl text-sm font-bold transition-all duration-300 outline-none"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <PasswordChecklist password={newPassword} username={username} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="resetstep-input-44" className="block text-xs font-semibold text-outline ml-2 mb-1">Nhập lại mật khẩu mới</label>
        <PasswordInput id="resetstep-input-44"
          className="w-full pl-4 py-3.5 bg-surface-container-low border-transparent focus:border-primary focus:ring-0 focus:bg-surface-container-lowest rounded-xl text-sm font-bold transition-all duration-300 outline-none"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          aria-invalid={passwordsMismatch(newPassword, confirmPassword)}
          aria-describedby="resetstep-input-44-hint"
          required
        />
        <PasswordMatchHint id="resetstep-input-44-hint" password={newPassword} confirm={confirmPassword} />
      </div>
      <button
        className="w-full py-4 bg-primary text-on-primary rounded-xl font-semibold text-sm shadow-xl shadow-primary/20 active:scale-[0.98] transition-all duration-300 disabled:opacity-50"
        disabled={loading || resetCode.length !== 6 || !isPasswordValid(newPassword, username) || !confirmPassword || passwordsMismatch(newPassword, confirmPassword)}
        type="submit"
      >
        {loading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
      </button>
      <button className="w-full text-[13px] font-semibold text-outline hover:text-primary transition-colors" type="button" onClick={() => setStep("forgot")}>
        Chưa nhận được mã? Gửi lại
      </button>
      <button className="w-full text-[13px] font-semibold text-outline hover:text-primary transition-colors" type="button" onClick={() => backToLogin()}>
        Quay lại đăng nhập
      </button>
    </>
  );
}
