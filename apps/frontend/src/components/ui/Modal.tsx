'use client';

import {
    useEffect,
    useId,
    useRef,
    useState,
    type MouseEvent,
    type ReactNode,
    type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type ModalProps = {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    title?: string;
    description?: string;
    size?: ModalSize;
    closeOnOverlayClick?: boolean;
    closeOnEscape?: boolean;
    showCloseButton?: boolean;
    panelClassName?: string;
    contentClassName?: string;
    initialFocusRef?: RefObject<HTMLElement | null>;
};

const sizeClasses: Record<ModalSize, string> = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-[min(96vw,80rem)] min-h-[min(88vh,52rem)]',
};

function joinClasses(...classes: Array<string | false | null | undefined>) {
    return classes.filter(Boolean).join(' ');
}

export default function Modal({
    open,
    onClose,
    children,
    title,
    description,
    size = 'md',
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    panelClassName,
    contentClassName,
    initialFocusRef,
}: ModalProps) {
    const [mounted, setMounted] = useState(false);
    const dialogRef = useRef<HTMLDivElement | null>(null);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!open || !mounted) {
            return;
        }

        const previousActiveElement = document.activeElement as HTMLElement | null;
        const originalOverflow = document.body.style.overflow;
        const originalPaddingRight = document.body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        document.body.style.overflow = 'hidden';

        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        const focusTarget = initialFocusRef?.current ?? dialogRef.current;
        requestAnimationFrame(() => {
            focusTarget?.focus();
        });

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
            previousActiveElement?.focus();
        };
    }, [initialFocusRef, mounted, open]);

    useEffect(() => {
        if (!open || !closeOnEscape) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [closeOnEscape, onClose, open]);

    if (!mounted || !open) {
        return null;
    }

    const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
        if (!closeOnOverlayClick || event.target !== event.currentTarget) {
            return;
        }

        onClose();
    };

    return createPortal(
        <div
            aria-hidden={false}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm sm:p-6"
            onClick={handleOverlayClick}
        >
            <div
                ref={dialogRef}
                role="dialog"
                tabIndex={-1}
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-describedby={description ? descriptionId : undefined}
                className={joinClasses(
                    'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-[2rem] border border-white/60 bg-neutral-canvas shadow-[0_30px_80px_rgba(15,23,42,0.18)]',
                    sizeClasses[size],
                    panelClassName,
                )}
            >
                {(title || description || showCloseButton) && (
                    <div className="flex items-start justify-between gap-4 border-b border-neutral-border px-6 py-5 sm:px-8">
                        <div className="min-w-0 flex-1">
                            {title && (
                                <h2
                                    id={titleId}
                                    className="text-2xl font-extrabold tracking-tight text-neutral-text-strong"
                                >
                                    {title}
                                </h2>
                            )}
                            {description && (
                                <p
                                    id={descriptionId}
                                    className="mt-2 text-sm font-medium leading-6 text-neutral-text-muted"
                                >
                                    {description}
                                </p>
                            )}
                        </div>

                        {showCloseButton && (
                            <button
                                type="button"
                                aria-label="Fechar modal"
                                onClick={onClose}
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:border-brand-primary/30 hover:text-brand-primary cursor-pointer"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        )}
                    </div>
                )}

                <div className={joinClasses('overflow-y-auto px-6 py-6 sm:px-8', contentClassName)}>
                    {children}
                </div>
            </div>
        </div>,
        document.body,
    );
}