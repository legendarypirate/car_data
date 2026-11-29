"use client";

import { Children, useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Delay before this element reveals, in ms. */
  delay?: number;
  /** When set, each direct child is wrapped and revealed `stagger` ms after the previous one. */
  stagger?: number;
};

export function Reveal({ children, as: Tag = "div", className, delay = 0, stagger }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    // Under prefers-reduced-motion the .reveal CSS already shows content immediately.
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (stagger !== undefined) {
    return (
      <Tag ref={ref} className={className}>
        {Children.toArray(children).map((child, index) => (
          <div
            key={index}
            className="reveal"
            data-visible={visible}
            style={{ "--reveal-delay": `${delay + index * stagger}ms` } as React.CSSProperties}
          >
            {child}
          </div>
        ))}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      className={className ? `reveal ${className}` : "reveal"}
      data-visible={visible}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
