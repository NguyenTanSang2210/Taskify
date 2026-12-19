import { useEffect, useState } from "react";
import { CONFIRM_EVENT } from "../confirm";
import Modal from "./Modal";

/** Hiển thị yêu cầu từ confirmAction(): một hộp thoại mỗi lúc, Esc hoặc bấm nền = Hủy. */
export default function ConfirmHost() {
  const [request, setRequest] = useState(null);

  useEffect(() => {
    const onConfirm = (e) => {
      setRequest((current) => {
        // Đang có hộp thoại mở: yêu cầu mới bị từ chối để không chồng hộp thoại lên nhau
        if (current) {
          e.detail?.resolve?.(false);
          return current;
        }
        return e.detail;
      });
    };
    window.addEventListener(CONFIRM_EVENT, onConfirm);
    return () => window.removeEventListener(CONFIRM_EVENT, onConfirm);
  }, []);

  if (!request) return null;

  const finish = (ok) => {
    request.resolve?.(ok);
    setRequest(null);
  };
  const confirmClass = request.danger
    ? "bg-error text-on-error hover:opacity-90"
    : "bg-primary text-on-primary hover:opacity-90";

  return (
    <Modal
      title={request.title}
      onClose={() => finish(false)}
      footer={
        <>
          <button type="button" onClick={() => finish(false)}
            className="px-4 py-2.5 rounded-xl border border-outline-variant/40 text-sm font-semibold text-on-surface hover:bg-surface-container-high">
            {request.cancelLabel || "Hủy"}
          </button>
          <button type="button" data-autofocus onClick={() => finish(true)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${confirmClass}`}>
            {request.confirmLabel || "Xác nhận"}
          </button>
        </>
      }
    >
      {request.message && <p className="text-sm leading-relaxed text-on-surface-variant">{request.message}</p>}
    </Modal>
  );
}
