import React, { useRef, useState, useEffect } from "react";
import { Box, Skeleton } from "@mui/material";

/**
 * LazyLoadWrapper
 * Uses IntersectionObserver to defer rendering of its children until they are close to the viewport.
 * Displays a Skeleton placeholder while off-screen or loading.
 *
 * @param {React.ReactNode} children - The component(s) to render once visible
 * @param {number|string}   placeholderHeight - Height of the placeholder skeleton
 * @param {string}          rootMargin - Margin around the root for intersection trigger (default: "100px")
 * @param {Function}        onVisible - Optional callback triggered when the component enters the viewport
 */
export default function LazyLoadWrapper({
  children,
  placeholderHeight = 200,
  rootMargin = "100px",
  onVisible,
  sx = {},
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (isVisible) return;

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (onVisible) {
            onVisible();
          }
        }
      },
      { rootMargin }
    );

    observer.observe(element);

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [isVisible, rootMargin, onVisible]);

  return (
    <Box ref={ref} sx={{ minHeight: isVisible ? "auto" : placeholderHeight, width: "100%", ...sx }}>
      {isVisible ? (
        children
      ) : (
        <Skeleton
          variant="rounded"
          height={placeholderHeight}
          sx={{ bgcolor: "rgba(0,0,0,0.04)", borderRadius: 3 }}
        />
      )}
    </Box>
  );
}
