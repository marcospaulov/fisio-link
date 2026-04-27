"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

interface ToastItem {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextData {
    showToast: (message: string, type?: ToastType) => void;
    hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextData>({} as ToastContextData);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const hideToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback((message: string, type: ToastType = "info") => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            hideToast(id);
        }, 5000);
    }, [hideToast]);

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}
            <ToastContainer toasts={toasts} hideToast={hideToast} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}

// Internal component for the container to avoid unnecessary re-renders of children
function ToastContainer({ toasts, hideToast }: { toasts: ToastItem[]; hideToast: (id: string) => void }) {
    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onHide={() => hideToast(toast.id)} />
            ))}
        </div>
    );
}

function Toast({ toast, onHide }: { toast: ToastItem; onHide: () => void }) {
    const icons = {
        success: "check_circle",
        error: "error",
        info: "info",
        warning: "warning",
    };

    const colors = {
        success: "bg-status-success/10 border-status-success/20 text-status-success",
        error: "bg-status-error/10 border-status-error/20 text-status-error",
        info: "bg-brand-primary/10 border-brand-primary/20 text-brand-primary",
        warning: "bg-amber-500/10 border-amber-500/20 text-amber-500",
    };

    return (
        <div 
            className={`
                ${colors[toast.type]} 
                backdrop-blur-md border px-6 py-4 rounded-2xl shadow-premium
                flex items-center gap-3 min-w-[320px] max-w-[480px]
                animate-in fade-in slide-in-from-right-8 duration-500 pointer-events-auto
                relative overflow-hidden group cursor-pointer
            `}
            onClick={onHide}
        >
            <span className="material-symbols-rounded text-2xl shrink-0">
                {icons[toast.type]}
            </span>
            <p className="text-sm font-bold tracking-tight leading-snug">{toast.message}</p>
            
            {/* Progress bar animation */}
            <div className="absolute bottom-0 left-0 h-1 bg-current opacity-20 w-full animate-progress" />
        </div>
    );
}
