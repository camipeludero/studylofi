import Draggable from "react-draggable";
import { useRef, useState, type ReactNode } from "react";
import CustomIcon from "./CustomIcon";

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
      <section ref={nodeRef} className={`window ${isMinimized ? "minimized" : ""} ${className}`} aria-label={title}>
        <div className="window-header">
          <p>{title}</p>
          <div className="window-btns">
            <button type="button" aria-label={`Minimize ${title}`} onClick={() => setIsMinimized(true)}>
              <CustomIcon name="min" />
            </button>
            <button type="button" aria-label={`Restore ${title}`} onClick={() => setIsMinimized(false)}>
              <CustomIcon name="max" />
            </button>
            <button type="button" aria-label={`Close ${title}`} onClick={close}>
              <CustomIcon name="close" />
            </button>
          </div>
        </div>
        <div className="window-body">{children}</div>
        <div className="window-footer">{footer}</div>
      </section>
    </Draggable>
  );
}
