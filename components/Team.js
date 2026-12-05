"use client";
import Image from "next/image";
import { Shield, Star, MapPin, Heart } from "lucide-react";

const Team = () => {
  const teamMembers = [
    {
      name: "Pak Rudi",
      role: "Driver",
      exp: "15 Tahun",
      initial: "R",
      bgColor: "bg-teal-900",
      avatar: "/avatar-rudi.png",
    },
    {
      name: "Kak Sinar",
      role: "CS & Trip Coordinator",
      exp: "8 Tahun",
      initial: "S",
      bgColor: "bg-orange-400",
      avatar: "/avatar-meni.png",
    },
    {
      name: "Bang Andi",
      role: "Senior Guide – Sailing",
      exp: "10 Tahun",
      initial: "A",
      bgColor: "bg-teal-600",
      avatar: "/avatar-andit.png",
    },
    {
      name: "Kak Meni",
      role: "CS & Customer Relations",
      exp: "5 Tahun",
      initial: "M",
      bgColor: "bg-orange-500",
      avatar: "/avatar-sinar.png",
    },
  ];

  const features = [
    {
      title: "Aman & Terpercaya",
      desc: "Semua perjalanan dilindungi asuransi perjalanan resmi",
      icon: Shield,
      iconBg: "bg-teal-900",
    },
    {
      title: "Berpengalaman",
      desc: "10+ tahun melayani ribuan traveler dari seluruh Indonesia",
      icon: Star,
      iconBg: "bg-teal-700",
    },
    {
      title: "Guide Lokal Ahli",
      desc: "Dipandu orang lokal yang hafal setiap sudut Flores & Komodo",
      icon: MapPin,
      iconBg: "bg-teal-800",
    },
    {
      title: "Pelayanan Tulus",
      desc: "Kami merawat setiap perjalananmu seperti perjalanan kami sendiri",
      icon: Heart,
      iconBg: "bg-teal-900",
    },
  ];

  return (
    <section
      id="team"
      className="min-h-screen bg-slate-50 dark:bg-dark py-10 md:py-12 px-4 md:px-6 relative flex flex-col justify-center"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-10 reveal">
          <span className="text-secondary font-bold tracking-widest uppercase text-[13px] block mb-2">
            Tim Kami
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary dark:text-white leading-tight mb-3">
            Profesional & Berpengalaman
          </h2>
          <p className="text-gray-500 dark:text-white/40 max-w-xl mx-auto text-sm">
            Dipandu oleh tim yang sudah 10+ tahun mengeksplor keindahan Flores
          </p>
        </div>

        {/* Team Members Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10">
          {teamMembers.map((member, idx) => (
            <div
              key={idx}
              className="group bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-[16px] md:rounded-[24px] p-4 md:p-6 text-center shadow-sm hover:shadow-md transition-all duration-300 reveal"
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              <div
                className={`w-20 h-20 md:w-24 md:h-24 ${member.bgColor} rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4 text-white text-xl md:text-2xl font-bold shadow-md overflow-hidden relative ring-4 ring-slate-100 dark:ring-white/15 group-hover:scale-105 group-hover:ring-secondary/50 transition-all duration-300`}
              >
                {member.avatar ? (
                  <Image
                    src={member.avatar}
                    alt={member.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  member.initial
                )}
              </div>
              <h4 className="text-xs md:text-sm font-bold text-primary dark:text-white mb-0.5">
                {member.name}
              </h4>
              <p className="text-gray-400 text-[8px] md:text-[10px] mb-2 md:mb-3">
                {member.role}
              </p>
              <div className="inline-block px-2 md:px-3 py-0.5 md:py-1 bg-slate-100 dark:bg-white/10 rounded-full text-[8px] md:text-[9px] font-bold text-gray-500 dark:text-white/60">
                {member.exp}
              </div>
            </div>
          ))}
        </div>

        {/* Features Highlights Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-12 md:mb-16">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-[#edf3f3] dark:bg-white/5 rounded-[16px] md:rounded-[20px] p-4 md:p-6 reveal"
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              <div
                className={`w-8 h-8 md:w-10 md:h-10 ${feature.iconBg} rounded-full flex items-center justify-center mb-3 md:mb-4 text-white`}
              >
                <feature.icon
                  size={14}
                  strokeWidth={2.5}
                  className="md:w-4 md:h-4"
                />
              </div>
              <h4 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-1 md:mb-2 leading-tight">
                {feature.title}
              </h4>
              <p className="text-gray-500 dark:text-white/40 text-[9px] md:text-xs leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Low Wave Divider to FAQ */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] translate-y-[1px]">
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

export default Team;
