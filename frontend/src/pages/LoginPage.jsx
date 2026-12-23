import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import LoginStep from "./login/LoginStep";
import OtpStep from "./login/OtpStep";
import ChangePasswordStep from "./login/ChangePasswordStep";
import ForgotStep from "./login/ForgotStep";
import ResetStep from "./login/ResetStep";
import SsoButton from "./login/SsoButton";
import useLoadEffect from "../hooks/useLoadEffect";
import ActivateStep from "./login/ActivateStep";
import BrandMark from "../components/BrandMark";
import { takeReturnTo } from "../auth/returnTo";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Luồng nhiều bước: "login" → ("changePassword" nếu đang dùng mật khẩu tạm) → ("otp" nếu vai trò cần OTP).
  // Ngoài ra "activate": kích hoạt tài khoản do quản trị tạo bằng mã nhận qua email;
  // "forgot" → "reset": quên mật khẩu (nhận mã qua email rồi đặt mật khẩu mới).
  // preAuthToken chỉ nằm trong state React
  // (không lưu localStorage): nó chỉ dùng được cho bước OTP, không gọi được API nghiệp vụ.
  const [step, setStep] = useState("login");
  const [preAuthToken, setPreAuthToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);
  // Bị đưa về đây vì token hết hạn / bị thu hồi (api.js, AuthContext) → báo cho người dùng biết lý do
  const [error, setError] = useState(() =>
    new URLSearchParams(window.location.search).get("reason") === "expired"
      ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
      : ""
  );
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  // Đếm ngược để cho phép "Gửi lại mã"
  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const finishLogin = (data) => {
    const userData = {
      id: data.userId,
      username: data.username,
      fullName: data.fullName,
      role: data.role,
    };
    login(userData, data.token);
    // về trang đang mở trước khi phải đăng nhập (liên kết trong email, phiên hết hạn); không có thì về Tổng quan
    navigate(takeReturnTo() || "/dashboard", { replace: true });
  };

  const backToLogin = (message = "") => {
    setStep("login");
    setPreAuthToken("");
    setMaskedEmail("");
    setOtpCode("");
    setNewPassword("");
    setConfirmPassword("");
    setActivationCode("");
    setResetCode("");
    setResendIn(0);
    setPassword("");
    setSuccessMsg("");
    setError(message);
  };

  // Quyết định bước kế tiếp từ phản hồi của máy chủ (dùng cho cả đăng nhập lẫn đổi mật khẩu bắt buộc)
  const handleNextStep = (data) => {
    if (data.nextStep === "OTP") {
      setPreAuthToken(data.preAuthToken);
      setMaskedEmail(data.maskedEmail || "");
      setResendIn(data.resendCooldownSeconds ?? 60);
      setOtpCode("");
      setStep("otp");
      return;
    }
    if (data.nextStep === "CHANGE_PASSWORD") {
      setPreAuthToken(data.preAuthToken);
      setNewPassword("");
      setConfirmPassword("");
      setStep("changePassword");
      return;
    }
    finishLogin(data);
  };
  const handleNextStepRef = useRef(handleNextStep);
  useEffect(() => {
    handleNextStepRef.current = handleNextStep;
  });

  // P5-C3: trường chuyển về /login/sso?code=…&state=… sau khi đăng nhập; xử lý một lần rồi xóa mã khỏi thanh địa chỉ
  const ssoHandled = useRef(false);
  const handleSsoReturn = useCallback(async () => {
    if (ssoHandled.current || window.location.pathname !== "/login/sso") return;
    ssoHandled.current = true;
    const q = new URLSearchParams(window.location.search);
    window.history.replaceState(null, "", "/login");
    if (q.get("error")) {
      setError("Đăng nhập bằng tài khoản trường đã bị hủy hoặc bị trường từ chối.");
      return;
    }
    if (!q.get("code") || !q.get("state")) return;
    setLoading(true);
    try {
      handleNextStepRef.current(await authApi.ssoCallback(q.get("code"), q.get("state")));
    } catch (err) {
      setError(err.message || "Không đăng nhập được bằng tài khoản trường.");
    } finally {
      setLoading(false);
    }
  }, []);
  useLoadEffect(handleSsoReturn);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);
    try {
      handleNextStep(await authApi.login(username, password));
    } catch (err) {
      setError(err.message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);
    try {
      const data = await authApi.verifyOtp(preAuthToken, otpCode.trim());
      finishLogin(data);
    } catch (err) {
      // Phiên xác thực hỏng (hết hạn / sai quá số lần / mã bị hủy) → quay lại bước 1 kèm thông báo
      if (err.status === 401 && /đăng nhập lại/i.test(err.message || "")) {
        backToLogin(err.message);
      } else {
        setError(err.message || "Xác thực OTP thất bại");
        setOtpCode("");
      }
    } finally {
      setLoading(false);
    }
  };

  const passwordsOk = () => {
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu nhập lại chưa khớp với mật khẩu mới.");
      return false;
    }
    return true;
  };

  const handleChangeInitialPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!passwordsOk()) return;
    setLoading(true);
    try {
      handleNextStep(await authApi.changeInitialPassword(preAuthToken, newPassword, confirmPassword));
    } catch (err) {
      if (err.status === 401) {
        backToLogin(err.message);
      } else {
        setError(err.message || "Không đổi được mật khẩu");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!passwordsOk()) return;
    setLoading(true);
    try {
      await authApi.activate(username.trim(), activationCode.trim(), newPassword, confirmPassword);
      backToLogin();
      setSuccessMsg("Kích hoạt thành công! Vui lòng đăng nhập bằng mật khẩu vừa đặt.");
    } catch (err) {
      setError(err.message || "Kích hoạt thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);
    try {
      const data = await authApi.forgotPassword(username.trim());
      setSuccessMsg(data.message || "Nếu tài khoản tồn tại, mã đã được gửi tới email đăng ký.");
      setResetCode("");
      setNewPassword("");
      setConfirmPassword("");
      setStep("reset");
    } catch (err) {
      setError(err.message || "Không gửi được yêu cầu");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!passwordsOk()) return;
    setLoading(true);
    try {
      await authApi.resetPassword(username.trim(), resetCode.trim(), newPassword, confirmPassword);
      backToLogin();
      setSuccessMsg("Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.");
    } catch (err) {
      setError(err.message || "Đặt lại mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setSuccessMsg("");
    setResending(true);
    try {
      const data = await authApi.resendOtp(preAuthToken);
      setResendIn(data.cooldownSeconds ?? 60);
      setOtpCode("");
      setSuccessMsg("Đã gửi mã mới. Mã cũ không còn hiệu lực.");
    } catch (err) {
      if (err.status === 401) {
        backToLogin(err.message);
      } else {
        setError(err.message || "Không gửi lại được mã");
      }
    } finally {
      setResending(false);
    }
  };

  const renderLoginForm = () => (
    <div className="w-full max-w-md z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-card p-8 md:p-10 rounded-2xl border border-outline-variant/60">
        <div className="text-center mb-8">
          <div className="inline-flex mb-4"><BrandMark size={48} /></div>
          <h1 className="text-3xl font-bold font-headline tracking-tight text-on-surface mb-2">Chào mừng trở lại</h1>
          <p className="text-on-surface-variant text-sm font-medium">Truy cập không gian làm việc học thuật của bạn</p>
        </div>

        {successMsg && (
          <div className="mb-6 p-4 bg-secondary-container text-on-secondary-container rounded-xl text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">check_circle</span>
            {successMsg}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-xs font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            {error}
          </div>
        )}

        <form
          className="space-y-5"
          onSubmit={{ login: handleLoginSubmit, otp: handleVerifyOtp, changePassword: handleChangeInitialPassword, activate: handleActivate, forgot: handleForgot, reset: handleReset }[step]}
        >
          {step === "login" ? (
            <>
              <LoginStep loading={loading} password={password} setError={setError} setPassword={setPassword} setStep={setStep} setSuccessMsg={setSuccessMsg} setUsername={setUsername} username={username} />
              <SsoButton disabled={loading} setError={setError} />
            </>
          ) : step === "otp" ? (
            <OtpStep backToLogin={backToLogin} handleResendOtp={handleResendOtp} loading={loading} maskedEmail={maskedEmail} otpCode={otpCode} resendIn={resendIn} resending={resending} setOtpCode={setOtpCode} />
          ) : step === "changePassword" ? (
            <ChangePasswordStep backToLogin={backToLogin} confirmPassword={confirmPassword} loading={loading} newPassword={newPassword} setConfirmPassword={setConfirmPassword} setNewPassword={setNewPassword} username={username} />
          ) : step === "forgot" ? (
            <ForgotStep backToLogin={backToLogin} loading={loading} setUsername={setUsername} username={username} />
          ) : step === "reset" ? (
            <ResetStep backToLogin={backToLogin} confirmPassword={confirmPassword} loading={loading} newPassword={newPassword} resetCode={resetCode} setConfirmPassword={setConfirmPassword} setNewPassword={setNewPassword} setResetCode={setResetCode} setStep={setStep} username={username} />
          ) : (
            <ActivateStep activationCode={activationCode} backToLogin={backToLogin} confirmPassword={confirmPassword} loading={loading} newPassword={newPassword} setActivationCode={setActivationCode} setConfirmPassword={setConfirmPassword} setNewPassword={setNewPassword} setUsername={setUsername} username={username} />
          )}
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface font-body overflow-x-hidden">
      {/* Header Overlay */}
      <header className="fixed top-0 w-full z-50 bg-surface/70 backdrop-blur-xl border-b border-outline-variant/5">
        <div className="flex justify-between items-center w-full px-6 md:px-12 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
             <BrandMark size={32} />
             <span className="text-xl font-semibold font-headline text-primary tracking-tight ">Taskify</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex items-center justify-center pt-24 pb-12 px-4 relative">
        
        {renderLoginForm()}
      </main>

      {/* Footer Area */}
      <footer className="w-full py-10 bg-surface-container-low/50 border-t border-outline-variant/10">
        <div className="flex flex-col md:flex-row justify-between items-center px-12 gap-6 max-w-7xl mx-auto text-outline">
          <div className="flex flex-col items-center md:items-start gap-1">
             <p className="text-[13px] font-semibold ">© {new Date().getFullYear()} Taskify</p>
             <p className="text-[13px] font-bold ">Hệ thống quản lý đề tài và nghiên cứu khoa học</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
