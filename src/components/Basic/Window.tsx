import Draggable from "react-draggable";
import { useRef, useState, type ReactNode } from "react";
import CustomIcon from "./CustomIcon";

const BAR = "flex h-8 items-center justify-between bg-lilac px-[1.125rem] text-[.8rem] text-white";
const HEADER_BTN =
  "ml-[3px] inline-flex size-6 items-center justify-center rounded-[2px] border-2 border-border bg-[ButtonFace] p-0.5";

type WindowProps = {
  title: string;
  className: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
};

export default function Window({ title, className, children, footer, onClose }: WindowProps) {
  // nodeRef avoids react-draggable's findDOMNode fallback, removed in React 19
  const nodeRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);

  if (!isOpen) return null;

  const close = () => {
    onClose?.();
    setIsOpen(false);
  };

  return (
    <Draggable handle=".window-header" cancel="button" nodeRef={nodeRef}>
      <section
        ref={nodeRef}
        className={`overflow-hidden rounded-[10px] border-3 border-border bg-white text-primary ${className}`}
        aria-label={title}
      >
        <div className={`window-header cursor-grab uppercase ${BAR}`}>
          <p>{title}</p>
          <div>
            <button type="button" className={HEADER_BTN} aria-label={`Minimize ${title}`} onClick={() => setIsMinimized(true)}>
              <CustomIcon name="min" />
            </button>
            <button type="button" className={HEADER_BTN} aria-label={`Restore ${title}`} onClick={() => setIsMinimized(false)}>
              <CustomIcon name="max" />
            </button>
            <button type="button" className={HEADER_BTN} aria-label={`Close ${title}`} onClick={close}>
              <CustomIcon name="close" />
            </button>
          </div>
        </div>
        <div hidden={isMinimized}>{children}</div>
        <div className={`lowercase ${BAR}`}>{footer}</div>
      </section>
    </Draggable>
  );
}
