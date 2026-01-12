"use client";

import { motion, useDragControls, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { useRef, ReactNode } from "react";

interface BottomSheetProps {
  children: ReactNode;
}

export function BottomSheet({ children }: BottomSheetProps) {
  const dragControls = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);

  // Calculate sheet height based on screen
  const minHeight = 280; // Collapsed height
  const maxHeight = typeof window !== "undefined" ? window.innerHeight * 0.7 : 500;

  // Transform y to opacity for the backdrop
  const backdropOpacity = useTransform(y, [-maxHeight, 0], [0.3, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const shouldClose = info.velocity.y > 500 || info.offset.y > 100;
    const shouldExpand = info.velocity.y < -500 || info.offset.y < -100;

    if (shouldClose) {
      // Snap to collapsed
      y.set(0);
    } else if (shouldExpand) {
      // Snap to expanded
      y.set(-(maxHeight - minHeight));
    } else {
      // Snap to nearest
      const currentY = y.get();
      if (currentY < -(maxHeight - minHeight) / 2) {
        y.set(-(maxHeight - minHeight));
      } else {
        y.set(0);
      }
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black pointer-events-none z-10"
        style={{ opacity: backdropOpacity }}
      />

      {/* Sheet */}
      <motion.div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 z-20 bg-white rounded-t-3xl shadow-2xl"
        style={{
          height: maxHeight,
          y,
        }}
        initial={{ y: maxHeight - minHeight }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        drag="y"
        dragControls={dragControls}
        dragConstraints={{ top: -(maxHeight - minHeight), bottom: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
      >
        {/* Handle */}
        <div
          className="absolute top-0 left-0 right-0 h-8 flex items-center justify-center cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Content */}
        <div className="pt-8 h-full overflow-hidden">{children}</div>
      </motion.div>
    </>
  );
}
