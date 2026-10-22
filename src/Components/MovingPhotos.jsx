import React, { useRef, useEffect, useState } from 'react';

const TOTAL_PHOTOS = 28;

// Sequential photos ordered 1 to 28
const PHOTOS = Array.from({ length: TOTAL_PHOTOS }, (_, i) => ({
  id: i + 1,
  src: `/prabhas/${i + 1}.webp`,
}));

const MovingPhotos = () => {
  const containerRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startScrollLeft = useRef(0);
  const [isGrabbed, setIsGrabbed] = useState(false);

  // Auto-scroll loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId;
    let lastTime = performance.now();

    const step = (currentTime) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Auto-move when not user-dragging
      if (!isDragging.current && container) {
        container.scrollLeft += 48 * delta; // Smooth ~48px/sec movement

        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          if (container.scrollLeft >= halfWidth) {
            container.scrollLeft -= halfWidth;
          } else if (container.scrollLeft <= 0) {
            container.scrollLeft += halfWidth;
          }
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Global mouse move & mouse up listeners for smooth drag anywhere
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      if (!isDragging.current || !containerRef.current) return;
      e.preventDefault();
      const walk = (e.pageX - startX.current) * 1.35;
      const container = containerRef.current;
      container.scrollLeft = startScrollLeft.current - walk;

      const halfWidth = container.scrollWidth / 2;
      if (halfWidth > 0) {
        if (container.scrollLeft >= halfWidth) {
          container.scrollLeft -= halfWidth;
          startScrollLeft.current -= halfWidth;
        } else if (container.scrollLeft <= 0) {
          container.scrollLeft += halfWidth;
          startScrollLeft.current += halfWidth;
        }
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        setIsGrabbed(false);
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  const handleMouseDown = (e) => {
    if (!containerRef.current) return;
    isDragging.current = true;
    setIsGrabbed(true);
    startX.current = e.pageX;
    startScrollLeft.current = containerRef.current.scrollLeft;
  };

  const handleTouchStart = () => {
    isDragging.current = true;
  };

  const handleTouchEnd = () => {
    // Small delay to allow touch momentum before resuming auto-scroll
    setTimeout(() => {
      isDragging.current = false;
    }, 200);
  };

  // Seamless wrap during native touch or wheel horizontal scrolling
  const handleScroll = () => {
    const container = containerRef.current;
    if (!container) return;
    const halfWidth = container.scrollWidth / 2;
    if (halfWidth > 0) {
      if (container.scrollLeft >= halfWidth) {
        container.scrollLeft -= halfWidth;
      } else if (container.scrollLeft <= 0) {
        container.scrollLeft += halfWidth;
      }
    }
  };

  return (
    <div className="relative w-full overflow-hidden mt-2 mb-4 py-1 select-none">
      {/* Left edge fade gradient */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />

      {/* Right edge fade gradient */}
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-l from-black via-black/80 to-transparent z-10" />

      {/* Interactive Horizontal Track */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onScroll={handleScroll}
        className={`flex overflow-x-auto no-scrollbar gap-3 sm:gap-4 px-2 ${
          isGrabbed ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ scrollBehavior: 'auto' }}
      >
        {/* First Sequence: 1 to 28 */}
        {PHOTOS.map((photo, index) => (
          <div
            key={`photo-a-${photo.id}`}
            className="flex-shrink-0 w-28 h-40 sm:w-36 sm:h-52 md:w-40 md:h-56 rounded-xl overflow-hidden border border-[#222528] bg-[#141517] shadow-lg pointer-events-none"
          >
            <img
              src={photo.src}
              alt=""
              draggable="false"
              loading={index < 6 ? 'eager' : 'lazy'}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </div>
        ))}

        {/* Duplicate Sequence: 1 to 28 for seamless endless wrap */}
        {PHOTOS.map((photo) => (
          <div
            key={`photo-b-${photo.id}`}
            className="flex-shrink-0 w-28 h-40 sm:w-36 sm:h-52 md:w-40 md:h-56 rounded-xl overflow-hidden border border-[#222528] bg-[#141517] shadow-lg pointer-events-none"
          >
            <img
              src={photo.src}
              alt=""
              draggable="false"
              loading="lazy"
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovingPhotos;
