"use client";
import Image from "next/image";
import { Star } from "lucide-react";

const Hero = () => {
  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-center items-center text-center px-4 md:px-6 overflow-hidden"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/hero-bg.jpeg"
          alt="Labuan Bajo Landscape"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/80 via-primary/60 to-primary/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mt-[-5vh] md:mt-[-10vh] w-full">
        <div 
          className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1 md:py-1.5 mb-5 md:mb-6 text-[9px] md:text-xs font-bold tracking-wide text-secondary bg-primary/20 backdrop-blur-md border border-secondary/30 rounded-full drop-shadow-md reveal"
          style={{ animationDelay: "100ms" }}
        >
          <Star size={12} className="fill-secondary md:w-3.5 md:h-3.5" />
          <span>10 Tahun Pengalaman · Terpercaya & Profesional</span>
        </div>

        <div 
          className="mb-4 md:mb-6 drop-shadow-lg reveal"
          style={{ animationDelay: "250ms" }}
        >
          <h2 className="text-sm md:text-lg font-extrabold tracking-[0.2em] text-white">
            <span className="text-secondary">MENUJU</span>FLORES.TRIP
          </h2>
        </div>

        <h1 
          className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-white mb-3 md:mb-4 leading-tight drop-shadow-2xl font-jakarta reveal"
          style={{ animationDelay: "400ms" }}
        >
          Pergilah Kemanapun <br />
          <span className="text-secondary">Tujuanmu</span>
        </h1>
        <p 
          className="text-xs md:text-lg text-white/90 mb-6 md:mb-8 max-w-2xl mx-auto leading-relaxed drop-shadow-md px-2 md:px-0 reveal"
          style={{ animationDelay: "550ms" }}
        >
          Jelajahi keindahan Flores & Komodo bersama tim profesional kami. Trip
          darat, overland, dan sailing yang tak terlupakan!
        </p>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-8 md:gap-16 mb-8 md:mb-10 mt-4 md:mt-6 relative z-20 drop-shadow-md">
          <div 
            className="text-center reveal"
            style={{ animationDelay: "700ms" }}
          >
            <p className="text-base md:text-xl font-extrabold text-white flex items-center justify-center gap-2">
              5000+
            </p>
            <p className="text-[9px] md:text-xs text-white tracking-wider mt-0.5 md:mt-1">
              Traveler
            </p>
          </div>
          <div 
            className="text-center reveal"
            style={{ animationDelay: "850ms" }}
          >
            <p className="text-base md:text-xl font-extrabold text-white flex items-center justify-center gap-2">
              20+
            </p>
            <p className="text-[9px] md:text-xs text-white tracking-wider mt-0.5 md:mt-1">
              Destinasi
            </p>
          </div>
          <div 
            className="text-center reveal"
            style={{ animationDelay: "1000ms" }}
          >
            <p className="text-base md:text-xl font-extrabold text-white flex items-center justify-center gap-2">
              4.9
            </p>
            <p className="text-[9px] md:text-xs text-white tracking-wider mt-0.5 md:mt-1">
              Rating
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center relative z-20 w-full max-w-[280px] sm:max-w-none mx-auto">
          <button 
            className="px-6 md:px-8 py-3 md:py-4 text-sm md:text-base bg-secondary text-primary font-bold rounded-2xl shadow-xl shadow-secondary/30 hover:scale-105 transition-all duration-300 reveal"
            style={{ animationDelay: "1150ms" }}
          >
            Booking Sekarang
          </button>
          <a
            href="#trip"
            className="px-6 md:px-8 py-3 md:py-4 text-sm md:text-base bg-white/10 backdrop-blur-md border border-white/30 text-white font-bold rounded-2xl hover:bg-white/20 transition-all duration-300 flex items-center justify-center reveal"
            style={{ animationDelay: "1300ms" }}
          >
            Lihat Paket Trip
          </a>
        </div>
      </div>

      {/* Low Wave Divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] translate-y-[1px]">
        <svg
          className="relative block w-[calc(100%+1.3px)] h-[50px] fill-slate-50 dark:fill-dark"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </section>
  );
};

export default Hero;
