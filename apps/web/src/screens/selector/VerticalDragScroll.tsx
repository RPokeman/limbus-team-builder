import React, { useRef } from "react";

export function VerticalDragScroll({ children }: { children: React.ReactNode }) {
  const drag = useRef<{ id: number; y: number; scrollTop: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);

  return (
    <div
      className="selector-catalog-scroll"
      onPointerDown={(event) => {
        suppressClick.current = false;
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX >= bounds.left + event.currentTarget.clientWidth) return;
        drag.current = { id: event.pointerId, y: event.clientY, scrollTop: event.currentTarget.scrollTop, active: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || event.pointerId !== start.id || event.buttons !== 1) return;
        const distance = event.clientY - start.y;
        if (!start.active) {
          if (Math.abs(distance) < 6 || event.currentTarget.scrollHeight <= event.currentTarget.clientHeight) return;
          start.active = true;
          suppressClick.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        event.currentTarget.scrollTop = start.scrollTop - distance;
      }}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; suppressClick.current = false; }}
      onPointerLeave={() => { if (!drag.current?.active) drag.current = null; }}
      onClickCapture={(event) => {
        if (event.detail === 0 || !suppressClick.current) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
