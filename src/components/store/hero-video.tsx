"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";

interface HeroVideoProps {
  src?: string;
  mobileSrc?: string;
  poster?: string;
}

export function HeroVideo({
  src = "/videos/hero-pc.mp4",
  mobileSrc = "/videos/hero-pc-mobile.mp4",
  poster = "/videos/hero-poster.jpg",
}: HeroVideoProps) {
  const [mounted, setMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const video = videoRef.current;
    if (!video) return;

    // Directives strictes pour WebKit / iOS Safari et Android Chrome
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");

    // Résolution de la source adaptée au viewport (Mobile vs Desktop)
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
    const targetSrc = isMobile ? mobileSrc : src;

    // Si la vidéo n'a pas encore chargé la bonne source, on force l'assignation
    if (!video.src || !video.src.includes(isMobile ? "mobile" : "hero-pc")) {
      video.src = targetSrc;
      video.load();
    }

    const startPlay = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            // Lecture automatique bloquée (ex: Mode économie d'énergie iOS)
          });
      }
    };

    startPlay();

    // Filet de sécurité : démarrer dès la première interaction utilisateur sur mobile
    const onUserInteraction = () => {
      if (video.paused) {
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    window.addEventListener("touchstart", onUserInteraction, { once: true, passive: true });
    window.addEventListener("pointerdown", onUserInteraction, { once: true, passive: true });
    window.addEventListener("scroll", onUserInteraction, { once: true, passive: true });

    // Observateur d'intersection optimisé pour GPU / batterie
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.paused) {
            video.play().then(() => setIsPlaying(true)).catch(() => {});
          }
        } else {
          // Pause uniquement si le Hero a défilé complètement hors de l'écran par le haut
          if (entry.boundingClientRect.bottom < 0) {
            video.pause();
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      window.removeEventListener("touchstart", onUserInteraction);
      window.removeEventListener("pointerdown", onUserInteraction);
      window.removeEventListener("scroll", onUserInteraction);
    };
  }, [mounted, mobileSrc, src]);

  return (
    <div ref={containerRef} className="absolute inset-0 h-full w-full overflow-hidden bg-slate-950">
      {/* Image Poster permanente en dessous pour éviter tout écran noir */}
      <div
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 pointer-events-none ${
          isPlaying ? "opacity-0" : "opacity-100"
        }`}
      >
        <Image
          src={poster}
          alt="Setup PC Gamer"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Lecteur Vidéo */}
      {mounted && (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster={poster}
          preload="auto"
          onPlaying={() => setIsPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transform-gpu transition-opacity duration-700 ${
            isPlaying ? "opacity-100" : "opacity-90"
          }`}
        >
          <source src={mobileSrc} media="(max-width: 768px)" type="video/mp4" />
          <source src={src} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
