"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const element = containerRef.current;
    if (!element) return;

    gsap.killTweensOf(element);

    const tween = gsap.fromTo(
      element,
      { autoAlpha: 0, y: 14 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        onComplete: () => {
          gsap.set(element, { clearProps: "transform" });
          ScrollTrigger.refresh();
        },
      }
    );

    const handleLoad = () => ScrollTrigger.refresh();
    if (document.readyState !== "complete") {
      window.addEventListener("load", handleLoad);
    }

    return () => {
      tween.kill();
      gsap.set(element, { autoAlpha: 0, y: 14 });
      window.removeEventListener("load", handleLoad);
    };
  }, [pathname]);

  return (
    <div ref={containerRef} style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}