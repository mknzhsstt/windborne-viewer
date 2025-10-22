import { useEffect, useState } from "react";

export type ToastType = "info" | "success" | "error" | "loading";

export type Toast = {
  id: string;
  message: string;
  type: ToastType;
  duration?: number; // auto-dismiss after ms (0 = no auto-dismiss)
};

type ToastItemProps = {
  toast: Toast;
  onRemove: (id: string) => void;
};

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Fade in
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onRemove(toast.id), 300); // Wait for fade out
      }, toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.duration, toast.id, onRemove]);

  const getToastStyles = () => {
    const baseStyles = {
      padding: "12px 16px",
      marginBottom: "8px",
      borderRadius: "6px",
      color: "white",
      fontWeight: "500",
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transform: isVisible ? "translateX(0)" : "translateX(100%)",
      opacity: isVisible ? 1 : 0,
      transition: "all 0.3s ease",
      cursor: "pointer",
      minWidth: "250px",
      maxWidth: "400px",
      wordBreak: "break-word" as const,
    };

    const typeStyles = {
      info: { backgroundColor: "#3b82f6" },
      success: { backgroundColor: "#22c55e" },
      error: { backgroundColor: "#ef4444" },
      loading: { backgroundColor: "#6366f1" },
    };

    return { ...baseStyles, ...typeStyles[toast.type] };
  };

  const getIcon = () => {
    switch (toast.type) {
      case "info":
        return "ℹ️";
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "loading":
        return "🔄";
      default:
        return "";
    }
  };

  return (
    <div
      style={getToastStyles()}
      onClick={() => {
        setIsVisible(false);
        setTimeout(() => onRemove(toast.id), 300);
      }}
    >
      <span>{getIcon()}</span>
      <span>{toast.message}</span>
    </div>
  );
}

type ToastContainerProps = {
  toasts: Toast[];
  onRemove: (id: string) => void;
};

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 1000,
        pointerEvents: "none",
      }}
    >
      {toasts.map((toast) => (
        <div key={toast.id} style={{ pointerEvents: "auto" }}>
          <ToastItem toast={toast} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}

// Hook for managing toasts
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (
    message: string,
    type: ToastType = "info",
    duration = 5000
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { id, message, type, duration };
    setToasts((prev) => [...prev, newToast]);
    return id;
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const updateToast = (id: string, message: string, type?: ToastType) => {
    setToasts((prev) =>
      prev.map((toast) =>
        toast.id === id ? { ...toast, message, ...(type && { type }) } : toast
      )
    );
  };

  return {
    toasts,
    addToast,
    removeToast,
    updateToast,
  };
}
