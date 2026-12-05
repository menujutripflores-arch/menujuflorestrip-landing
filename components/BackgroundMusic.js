"use client";
import { useEffect, useRef, useState } from "react";
import { FaVolumeMute } from "react-icons/fa";

const BackgroundMusic = () => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    // 1. Create Audio instance
    const audio = new Audio("/audio.mp3");
    audio.loop = true;
    audioRef.current = audio;

    // Check if the user previously muted it
    const isMutedLocally = localStorage.getItem("music_muted") === "true";

    const handlePlayAttempt = () => {
      if (audioRef.current && !localStorage.getItem("music_muted")) {
        audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch((err) => {
            console.log(
              "Autoplay blocked. Will play on first interaction.",
              err,
            );
            // Setup listener for interaction if autoplay is blocked
            const handleInteraction = () => {
              if (audioRef.current && !localStorage.getItem("music_muted")) {
                audioRef.current
                  .play()
                  .then(() => {
                    setIsPlaying(true);
                  })
                  .catch((e) =>
                    console.log("Failed to play on interaction:", e),
                  );
              }
              cleanupListeners();
            };

            const cleanupListeners = () => {
              window.removeEventListener("click", handleInteraction);
              window.removeEventListener("touchstart", handleInteraction);
              window.removeEventListener("scroll", handleInteraction);
            };

            window.addEventListener("click", handleInteraction);
            window.addEventListener("touchstart", handleInteraction);
            window.addEventListener("scroll", handleInteraction);
          });
      }
    };

    if (!isMutedLocally) {
      handlePlayAttempt();
    }

    // Auto fade tooltip after 5 seconds
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 5000);

    return () => {
      clearTimeout(timer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      localStorage.setItem("music_muted", "true");
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          localStorage.removeItem("music_muted");
          setIsPlaying(true);
        })
        .catch((err) => console.error("Error playing audio:", err));
    }
    // Briefly show tooltip showing status change
    setShowTooltip(true);
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 3000);
  };

  return (
    <div className="fixed top-6 left-6 z-50 flex items-center gap-2.5 select-none pointer-events-auto">
      <button
        onClick={togglePlay}
        className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/80 dark:bg-dark/80 backdrop-blur-md border border-gray-200 dark:border-white/10 flex items-center justify-center shadow-lg shadow-black/10 hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer"
        title={isPlaying ? "Mute Musik Latar" : "Putar Musik Latar"}
      >
        {isPlaying ? (
          <div className="flex items-end gap-[3px] h-4 w-4 justify-center relative">
            <span className="w-[3px] bg-secondary rounded-full animate-music-bar-1" />
            <span className="w-[3px] bg-secondary rounded-full animate-music-bar-2" />
            <span className="w-[3px] bg-secondary rounded-full animate-music-bar-3" />
          </div>
        ) : (
          <FaVolumeMute className="text-gray-400 dark:text-white/40 text-base md:text-lg group-hover:text-primary dark:group-hover:text-secondary transition-colors" />
        )}
      </button>
      {showTooltip && (
        <div className="bg-white/90 dark:bg-dark/90 backdrop-blur-md border border-gray-100 dark:border-white/10 px-3 py-1.5 rounded-xl text-[10px] font-bold text-primary dark:text-white shadow-lg animate-in fade-in slide-in-from-left-4 duration-300">
          🔊 Musik Latar: {isPlaying ? "Aktif" : "Mute"}
        </div>
      )}
    </div>
  );
};

export default BackgroundMusic;
