"use client";
import { Star, Quote } from "lucide-react";

const Reviews = () => {
  const reviews = [
    {
      id: 1,
      name: "Rina Kusuma",
      role: "Jakarta",
      text: "Trip sailing 3D2N ke Komodo luar biasa! Guide-nya super ramah dan profesional. Wajib repeat!",
      initials: "RK",
      rating: 5,
    },
    {
      id: 2,
      name: "Budi Santoso",
      role: "Surabaya",
      text: "Overland Flores Middle class sangat worth it. Penginapan bersih, makan enak, pemandangan surga banget.",
      initials: "BS",
      rating: 5,
    },
    {
      id: 3,
      name: "Maya Putri",
      role: "Bandung",
      text: "Pelayanan tim Menuju Flores luar biasa. Dari booking sampai pulang semua lancar. 10/10!",
      initials: "MP",
      rating: 5,
    },
    {
      id: 4,
      name: "Dian Rahmadi",
      role: "Yogyakarta",
      text: "Kapal Zahra Jaya sangat nyaman. Snorkeling di Pink Beach adalah pengalaman terbaik hidup saya!",
      initials: "DR",
      rating: 5,
    },
  ];

  return (
    <section
      id="review"
      className="min-h-screen bg-primary py-10 md:py-12 px-4 md:px-6 relative flex flex-col justify-center"
    >
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header Section */}
        <div className="text-center mb-10 reveal">
          <span className="text-secondary font-bold tracking-widest uppercase text-[13px] block mb-2">
            Testimoni
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
            Apa Kata Mereka?
          </h2>
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className="fill-secondary text-secondary"
                />
              ))}
            </div>
            <p className="text-white/70 text-[11px]">
              4.9 dari 5 (500+ review)
            </p>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-8 md:mb-10">
          {reviews.map((review, idx) => (
            <div
              key={review.id}
              className="bg-white/5 backdrop-blur-md border border-white/10 p-4 md:p-6 rounded-[20px] md:rounded-[24px] flex flex-col justify-between hover:bg-white/10 transition-all duration-300 reveal"
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              <div>
                <Quote className="text-secondary mb-2 md:mb-4 rotate-180" size={18} />
                <p className="text-white/90 text-xs md:text-sm leading-relaxed mb-4 md:mb-6">
                  {review.text}
                </p>
              </div>

              <div className="flex items-end justify-between">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-teal-800 rounded-full flex items-center justify-center font-bold text-white text-[10px] md:text-xs border border-white/10">
                    {review.initials}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-[11px] md:text-xs">
                      {review.name}
                    </h4>
                    <p className="text-white/40 text-[9px] md:text-[10px]">{review.role}</p>
                  </div>
                </div>
                <div className="flex gap-0.5 mb-1">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      className="md:w-3 md:h-3 fill-secondary text-secondary"
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Stats Row */}
        <div className="grid grid-cols-3 gap-2 md:gap-4 mb-12 md:mb-16 reveal">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 py-4 md:py-6 rounded-[16px] md:rounded-[20px] text-center">
            <h3 className="text-lg md:text-2xl font-extrabold text-secondary mb-0.5">
              5000+
            </h3>
            <p className="text-white/60 text-[7px] md:text-[9px] font-medium uppercase tracking-wider">
              Traveler Puas
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 py-4 md:py-6 rounded-[16px] md:rounded-[20px] text-center">
            <h3 className="text-lg md:text-2xl font-extrabold text-secondary mb-0.5">
              10 Thn
            </h3>
            <p className="text-white/60 text-[7px] md:text-[9px] font-medium uppercase tracking-wider">
              Pengalaman
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 py-4 md:py-6 rounded-[16px] md:rounded-[20px] text-center">
            <h3 className="text-lg md:text-2xl font-extrabold text-secondary mb-0.5">
              20+
            </h3>
            <p className="text-white/60 text-[7px] md:text-[9px] font-medium uppercase tracking-wider">
              Destinasi
            </p>
          </div>
        </div>
      </div>

      {/* Low Wave Divider to Team */}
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

export default Reviews;
