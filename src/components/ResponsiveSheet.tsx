/**
 * Orientation-Aware Responsive Modal & Bottom-Sheet Drawer
 * - Portrait Mobile: Renders as a swipe-to-dismiss bottom sheet with drag handle.
 * - Landscape / Desktop: Renders as a centered dialog container without backdrop blur over WebGL.
 */

import React, { useRef, useState } from 'react';
import { useViewport } from '../hooks/useViewport';

interface ResponsiveSheetProps {
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  accentBorderClass?: string;
}

export const ResponsiveSheet: React.FC<ResponsiveSheetProps> = ({
  onClose,
  children,
  maxWidthClass = 'max-w-4xl',
  accentBorderClass = 'border-pink-500/35',
}) => {
  const { isPortrait, width } = useViewport();
  const isBottomSheet = isPortrait && width < 768;

  const dragStartY = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartY.current = e.clientY;
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const dy = e.clientY - dragStartY.current;
    if (dy > 0) setDragOffset(dy);
  };

  const handleDragEnd = () => {
    if (dragOffset > 90) {
      onClose();
    }
    dragStartY.current = null;
    setDragOffset(0);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-black/80 ${
        isBottomSheet ? 'items-end justify-center p-0' : 'items-center justify-center p-3 md:p-5'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} flex flex-col bg-slate-950 border ${accentBorderClass} shadow-2xl overflow-hidden transition-transform duration-150 ${
          isBottomSheet
            ? 'rounded-t-3xl max-h-[88dvh] pb-safe'
            : 'rounded-2xl max-h-[92dvh]'
        }`}
        style={{
          transform: dragOffset > 0 ? `translate3d(0, ${dragOffset}px, 0)` : undefined,
        }}
      >
        {/* Drag Handle for Portrait & Touch Swipe-Down Dismissal */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="w-full py-2.5 flex items-center justify-center bg-slate-950 cursor-grab active:cursor-grabbing shrink-0 sm:hidden"
          style={{ touchAction: 'none' }}
          aria-label="Swipe down to close"
        >
          <div className="w-12 h-1.5 rounded-full bg-slate-700" />
        </div>

        {children}
      </div>
    </div>
  );
};
