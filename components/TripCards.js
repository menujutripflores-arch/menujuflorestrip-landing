"use client";
import Link from "next/link";
import { useState } from "react";
import {
  FaMountain,
  FaAnchor,
  FaShip,
  FaStar,
  FaGlobeAmericas,
  FaRegStar,
} from "react-icons/fa";
import TripDarat from "./TripDarat";
import TripOverland from "./TripOverland";
import TripSailing from "./TripSailing";
import TripSpecial from "./TripSpecial";

const TripCards = () => {
  const [activeCategory, setActiveCategory] = useState("Trip Darat");
  const [activeSubCategory, setActiveSubCategory] = useState("Open Trip");

  const categories = [
    { name: "Trip Darat", desc: "Tour darat eksklusif", icon: FaMountain },
    { name: "Overland Flores", desc: "Jelajah lintas Flores", icon: FaAnchor },
    { name: "Sailing Trip", desc: "Petualangan di laut", icon: FaShip },
    { name: "Special Trip", desc: "Promo & paket spesial", icon: FaStar },
  ];

  return (
    <section
      id="trip"
      className="min-h-screen bg-slate-100 dark:bg-dark py-12 md:py-20 px-4 md:px-6 relative"
    >
      <div className="max-w-6xl mx-auto mb-10">
        {/* Header Section */}
        <div className="text-center mb-8 reveal">
          <span className="text-secondary font-bold tracking-widest uppercase text-[13px] block mb-1 animate-bounce">
            PILIH PAKET TRIP
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-primary dark:text-white leading-tight mb-3">
            Temukan Trip Idealmu
          </h2>
          <p className="text-gray-500 dark:text-white/40 max-w-md mx-auto text-[11px] md:text-xs">
            Jelajahi pilihan trip di Labuan Bajo dan Flores.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm font-semibold text-primary dark:text-white">
            <Link href="/sailing" className="underline underline-offset-4">Katalog Sailing</Link>
            <Link href="/flores-trips" className="underline underline-offset-4">Katalog Trip Darat</Link>
          </div>
        </div>

        {/* Category Selector */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-7 max-w-3xl mx-auto mb-8 reveal">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`flex flex-col items-center justify-center p-2 md:p-4 rounded-[16px] md:rounded-[24px] transition-all duration-500 border shadow-sm w-full h-[85px] md:h-[110px] ${activeCategory === cat.name
                  ? "bg-primary border-primary shadow-xl shadow-primary/20"
                  : "bg-white/50 dark:bg-white/5 border-gray-100 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:shadow-md"
                }`}
            >
              <div
                className={`mb-1.5 md:mb-3 p-1.5 md:p-2 rounded-xl transition-colors ${activeCategory === cat.name ? "bg-white/10 text-secondary" : "bg-primary/5 text-primary/40 dark:text-secondary"}`}
              >
                <cat.icon size={14} className="md:w-4 md:h-4" />
              </div>
              <div className="text-center">
                <h4
                  className={`text-[10px] md:text-sm font-bold mb-0.5 md:mb-1 ${activeCategory === cat.name ? "text-white" : "text-primary dark:text-white"}`}
                >
                  {cat.name}
                </h4>
                <p
                  className={`text-[8px] md:text-[9px] leading-tight px-1 line-clamp-1 md:line-clamp-none ${activeCategory === cat.name ? "text-white/60" : "text-gray-400 dark:text-white/40"}`}
                >
                  {cat.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Sub-Category Selector (Open/Private) - For Trip Darat & Overland Flores */}
        {(activeCategory === "Trip Darat" || activeCategory === "Overland Flores") && (
          <div className="max-w-xl mx-auto mb-6 reveal">
            <div className="flex p-1 md:p-1.5 bg-white dark:bg-white/5 rounded-xl md:rounded-2xl border border-gray-100 dark:border-white/10 mb-4 shadow-md h-11 md:h-14">
              <button
                onClick={() => setActiveSubCategory("Open Trip")}
                className={`flex-1 flex items-center justify-center gap-1.5 md:gap-2 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-all ${activeSubCategory === "Open Trip"
                    ? "bg-primary text-white shadow-lg"
                    : "text-primary/40 dark:text-white/40 hover:text-primary dark:hover:text-white"
                  }`}
              >
                <FaGlobeAmericas size={14} className="md:w-4 md:h-4" /> Open Trip
              </button>
              <button
                onClick={() => setActiveSubCategory("Private Trip")}
                className={`flex-1 flex items-center justify-center gap-1.5 md:gap-2 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-all ${activeSubCategory === "Private Trip"
                    ? "bg-secondary text-primary shadow-lg"
                    : "text-primary/40 dark:text-white/40 hover:text-primary dark:hover:text-white"
                  }`}
              >
                <FaRegStar size={14} className="md:w-4 md:h-4" /> Private Trip
              </button>
            </div>
            <p className="text-center text-[9px] md:text-xs text-gray-500 dark:text-white/40 italic px-2">
              {activeCategory === "Overland Flores" && activeSubCategory === "Open Trip"
                ? "Jadwal 2× sebulan dari Labuan Bajo / Ende. Overland 5D4N – all-in."
                : activeSubCategory === "Open Trip"
                  ? "Jadwal tetap, harga fix per orang. Bergabung bersama peserta lain."
                  : "Sewa eksklusif untuk rombonganmu. Itinerary bisa disesuaikan sepenuhnya."}
            </p>
          </div>
        )}

        {/* Main Content Area */}
        {activeCategory === "Trip Darat" && (
          <TripDarat activeSubCategory={activeSubCategory} />
        )}

        {activeCategory === "Overland Flores" && (
          <TripOverland activeSubCategory={activeSubCategory} />
        )}

        {activeCategory === "Sailing Trip" && (
          <TripSailing />
        )}

        {activeCategory === "Special Trip" && (
          <TripSpecial />
        )}
      </div>

      {/* Low Wave Divider */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-0 translate-y-px">
        <svg
          className="relative block w-[calc(100%+1.3px)] h-[50px] fill-primary"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </section>
  );
};

export default TripCards;
