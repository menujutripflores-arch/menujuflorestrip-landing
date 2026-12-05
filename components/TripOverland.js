"use client";
import {
  FaUsers,
  FaRegStar,
  FaStar,
  FaWhatsapp,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaRegClock,
  FaRegCalendarAlt,
  FaTimesCircle,
  FaRoute,
  FaClipboardList,
  FaQuestionCircle,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import Image from "next/image";
import { useState, useEffect } from "react";
import Papa from "papaparse";

const TripOverland = ({ activeSubCategory }) => {
  const [overlandTiers, setOverlandTiers] = useState({});
  const [overlandPrivateData, setOverlandPrivateData] = useState({});
  const [activeTier, setActiveTier] = useState("Standar");
  const [activeDuration, setActiveDuration] = useState("2D1N");
  const [showCompare, setShowCompare] = useState(false);
  const [activeTab, setActiveTab] = useState("include");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [openTripPax, setOpenTripPax] = useState(1);

  // New Private Pricing Calculator States
  const [selectedPrivateClass, setSelectedPrivateClass] = useState("Standar");
  const [selectedPrivatePax, setSelectedPrivatePax] = useState(4);
  const [showPrivateTable, setShowPrivateTable] = useState(false);
  const [overlandPrivatePricing, setOverlandPrivatePricing] = useState({});

  const basePricing = {
    Standar: [
      6000000, 5100000, 4350000, 4000000, 3500000, 3350000, 3500000, 3250000,
      3000000, 2500000, 2500000,
    ],
    "Middle Exclusive": [
      6500000, 5550000, 4750000, 4350000, 4000000, 3750000, 4000000, 3900000,
      3550000, 3000000, 3000000,
    ],
    Akomodasi: [
      7500000, 6250000, 5250000, 4850000, 4350000, 4250000, 4500000, 4250000,
      3850000, 3500000, 3350000,
    ],
  };

  const getDurationScale = (dur) => {
    switch (dur) {
      case "2D1N":
        return 1.0;
      case "3D2N":
        return 1.4;
      case "4D3N":
        return 1.8;
      case "5D4N":
        return 2.2;
      case "6D5N":
        return 2.6;
      default:
        return 1.0;
    }
  };

  const getPriceForPax = (tier, idx) => {
    const normalizedDuration = activeDuration
      ? activeDuration.toUpperCase().trim()
      : "";
    if (
      overlandPrivatePricing[normalizedDuration] &&
      overlandPrivatePricing[normalizedDuration][tier] &&
      overlandPrivatePricing[normalizedDuration][tier][idx]
    ) {
      return overlandPrivatePricing[normalizedDuration][tier][idx];
    }
    const scale = getDurationScale(normalizedDuration);
    const baseList = basePricing[tier] || basePricing["Standar"];
    const basePrice = baseList[idx] || 0;
    return Math.round(basePrice * scale);
  };

  const getEstimatedPrice = () => {
    const idx = selectedPrivatePax >= 11 ? 10 : selectedPrivatePax - 1;
    return getPriceForPax(selectedPrivateClass, idx);
  };

  const formatPrice = (price) => {
    if (!price) return "Rp -";
    if (price.toString().trim().startsWith("Rp")) {
      return price;
    }
    const clean = price.toString().replace(/[^0-9]/g, "");
    if (!clean) return price;
    return `Rp ${parseInt(clean).toLocaleString("id-ID")}`;
  };

  const handlePrivateWhatsAppClick = () => {
    const estPrice = getEstimatedPrice();
    const message = `Halo CS 2 Private Trip, saya tertarik untuk memesan Private Trip Overland Flores dengan detail berikut:

Durasi: ${activeDuration}
Jumlah Peserta: ${selectedPrivatePax >= 11 ? "11+" : selectedPrivatePax} Pax
Pilihan Akomodasi: ${selectedPrivateClass}
Estimasi Harga: ${formatPrice(estPrice)} / Pax`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleOpenTripWhatsAppClick = () => {
    const price = overlandTiers[activeTier]?.price || "-";
    const duration = overlandTiers[activeTier]?.facilities?.durasi || "5D4N";
    const message = `Halo, saya tertarik untuk memesan Open Trip Overland Flores dengan detail berikut:

Kelas Paket: ${activeTier}
Durasi: ${duration}
Harga: ${formatPrice(price)} / Pax

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_API_URL;

  useEffect(() => {
    const fetchOverlandData = async () => {
      try {
        if (!CMS_API_URL) {
          throw new Error("CMS_API_URL is not defined in environment variables.");
        }
        const res = await fetch(
          CMS_API_URL.includes("?")
            ? `${CMS_API_URL}&t=${Date.now()}`
            : `${CMS_API_URL}?t=${Date.now()}`
        );
        const json = await res.json();

        if (json && json.status === "success" && json.data) {
          const tripsRaw = json.data.Trips?.rows || [];
          const privatePricingRaw = json.data.Private_Pricing?.rows || [];

          if (tripsRaw.length > 0) {
            // 1. Process Overland Open Tiers
            const openTrips = tripsRaw.filter(
              (t) => t.id && t.category && t.category.toLowerCase().trim() === "overland" && t.trip_type && t.trip_type.toLowerCase().trim() === "open"
            );

            if (openTrips.length > 0) {
              const newTiers = {};
              openTrips.forEach((trip) => {
                const include = trip.includes
                  ? trip.includes.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const exclude = trip.excludes
                  ? trip.excludes.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const itinerary = trip.itinerary
                  ? trip.itinerary.split(";").map((x) => {
                      const trimmed = x.trim();
                      const colonIdx = trimmed.indexOf(":");
                      if (colonIdx !== -1) {
                        return {
                          day: trimmed.slice(0, colonIdx).trim(),
                          desc: trimmed.slice(colonIdx + 1).trim(),
                        };
                      }
                      return { day: "", desc: trimmed };
                    }).filter((x) => x.day || x.desc)
                  : [];
                const terms = trip.terms
                  ? trip.terms.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const faq = trip.faq
                  ? trip.faq.split(";").map((x) => {
                      const trimmed = x.trim();
                      const pipeIdx = trimmed.indexOf("|");
                      if (pipeIdx !== -1) {
                        let q = trimmed.slice(0, pipeIdx).trim();
                        let a = trimmed.slice(pipeIdx + 1).trim();
                        if (q.toUpperCase().startsWith("Q:")) q = q.slice(2).trim();
                        if (a.toUpperCase().startsWith("A:")) a = a.slice(2).trim();
                        return { q, a };
                      }
                      return null;
                    }).filter(Boolean)
                  : [];

                const tierName = trip.title || "Standar";
                newTiers[tierName] = {
                  price: trip.price,
                  badge: trip.badge || null,
                  image: trip.image_cover || "/waerebo.png",
                  facilities: {
                    penginapan: trip.penginapan || "",
                    transportasi: trip.transportasi || "",
                    konsumsi: trip.konsumsi || "",
                    pemandu: trip.pemandu || "",
                    durasi: trip.duration || "",
                  },
                  destinations: trip.destinations
                    ? trip.destinations.split(",").map((d) => d.trim()).filter(Boolean)
                    : [],
                  includeList: include.length > 0 ? include : null,
                  excludeList: exclude.length > 0 ? exclude : null,
                  itineraryList: itinerary.length > 0 ? itinerary : null,
                  termsList: terms.length > 0 ? terms : null,
                  faqList: faq.length > 0 ? faq : null,
                };
              });
              setOverlandTiers(newTiers);
              const keys = Object.keys(newTiers);
              if (keys.length > 0) {
                setActiveTier((prev) => (keys.includes(prev) ? prev : keys[0]));
              }
            }

            // 2. Process Overland Private Packages
            const privateTrips = tripsRaw.filter(
              (t) => t.id && t.category && t.category.toLowerCase().trim() === "overland" && t.trip_type && t.trip_type.toLowerCase().trim() === "private"
            );

            if (privateTrips.length > 0) {
              const newPrivateData = {};
              privateTrips.forEach((trip) => {
                const dur = (trip.duration || "").toString().toUpperCase().trim();
                if (!dur) return;

                const include = trip.includes
                  ? trip.includes.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const exclude = trip.excludes
                  ? trip.excludes.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const itinerary = trip.itinerary
                  ? trip.itinerary.split(";").map((x) => {
                      const trimmed = x.trim();
                      const colonIdx = trimmed.indexOf(":");
                      if (colonIdx !== -1) {
                        return {
                          day: trimmed.slice(0, colonIdx).trim(),
                          desc: trimmed.slice(colonIdx + 1).trim(),
                        };
                      }
                      return { day: "", desc: trimmed };
                    }).filter((x) => x.day || x.desc)
                  : [];
                const terms = trip.terms
                  ? trip.terms.split(";").map((x) => x.trim()).filter(Boolean)
                  : [];
                const faq = trip.faq
                  ? trip.faq.split(";").map((x) => {
                      const trimmed = x.trim();
                      const pipeIdx = trimmed.indexOf("|");
                      if (pipeIdx !== -1) {
                        let q = trimmed.slice(0, pipeIdx).trim();
                        let a = trimmed.slice(pipeIdx + 1).trim();
                        if (q.toUpperCase().startsWith("Q:")) q = q.slice(2).trim();
                        if (a.toUpperCase().startsWith("A:")) a = a.slice(2).trim();
                        return { q, a };
                      }
                      return null;
                    }).filter(Boolean)
                  : [];

                newPrivateData[dur] = {
                  destinations: trip.destinations
                    ? trip.destinations.split(",").map((d) => d.trim()).filter(Boolean)
                    : [],
                  services: include,
                  excludeList: exclude.length > 0 ? exclude : null,
                  itineraryList: itinerary.length > 0 ? itinerary : null,
                  termsList: terms.length > 0 ? terms : null,
                  faqList: faq.length > 0 ? faq : null,
                  note: trip.description || "",
                };
              });
              setOverlandPrivateData(newPrivateData);
              const keys = Object.keys(newPrivateData);
              if (keys.length > 0) {
                setActiveDuration((prev) => {
                  const normPrev = prev ? prev.toUpperCase().trim() : "";
                  return keys.includes(normPrev) ? normPrev : keys[0];
                });
              }
            }
          }

          // 3. Process Overland Private Pricing
          if (privatePricingRaw && privatePricingRaw.length > 0) {
            const pricingByDuration = {};
            privatePricingRaw
              .filter((p) => p.trip_id === "overland-private")
              .forEach((row) => {
                const dur = (row.duration || "").toString().toUpperCase().trim();
                if (!dur) return;

                if (!pricingByDuration[dur]) {
                  pricingByDuration[dur] = {
                    Standar: [],
                    "Middle Exclusive": [],
                    Akomodasi: [],
                  };
                }

                const cleanVal = (val) => {
                  if (!val) return 0;
                  if (typeof val === "number") return val;
                  return parseInt(val.toString().replace(/[^0-9]/g, "")) || 0;
                };

                const priceStandard = cleanVal(row.price_standard);
                const priceMiddle = cleanVal(row.price_middle);
                const priceAkomodasi = cleanVal(row.price_akomodasi);

                let idx = -1;
                const pax = (row.pax_range || "").toString().trim();
                if (pax === "11+" || pax === "11") {
                  idx = 10;
                } else {
                  const parsedPax = parseInt(pax);
                  if (parsedPax >= 1 && parsedPax <= 10) {
                    idx = parsedPax - 1;
                  }
                }

                if (idx !== -1) {
                  pricingByDuration[dur]["Standar"][idx] = priceStandard;
                  pricingByDuration[dur]["Middle Exclusive"][idx] = priceMiddle;
                  pricingByDuration[dur]["Akomodasi"][idx] = priceAkomodasi;
                }
              });
            setOverlandPrivatePricing(pricingByDuration);
          }
        }
      } catch (err) {
        console.error("Error fetching or parsing Overland data:", err);
      }
    };

    fetchOverlandData();
  }, [CMS_API_URL]);

  if (activeSubCategory === "Open Trip") {
    return (
      <div className="max-w-5xl mx-auto">
        {/* Selected Tier Detail */}
        <div key={activeTier} className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
          {/* Right Box: Pricing & Summary Card */}
          <div className="md:col-span-2 bg-white dark:bg-white/5 rounded-[32px] overflow-hidden shadow-2xl flex flex-col border border-gray-100 dark:border-white/10 animate-smoothReveal">
            {/* Destination Image */}
            <div className="p-4 md:p-5 pb-0">
              <div className="relative w-full h-48 md:h-56 overflow-hidden rounded-2xl">
                <Image
                  src={overlandTiers[activeTier]?.image || "/waerebo.png"}
                  alt={activeTier}
                  fill
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
                {overlandTiers[activeTier]?.badge && (
                  <span
                    className={`absolute top-3 right-3 px-3 py-1 text-[9px] font-black rounded-full uppercase tracking-wider shadow-lg ${
                      overlandTiers[activeTier].badge === "Best Seller"
                        ? "bg-secondary text-primary"
                        : overlandTiers[activeTier].badge === "Premium"
                          ? "bg-purple-500 text-white"
                          : "bg-white/90 text-primary"
                    }`}
                  >
                    {overlandTiers[activeTier].badge}
                  </span>
                )}
              </div>
            </div>

            {/* Jumlah Peserta Section */}
            <div className="p-5 md:p-6 flex flex-col gap-4">
              <span className="inline-block w-fit px-3 py-1 bg-secondary/15 text-secondary text-[12px] font-black rounded-full uppercase tracking-widest">
                Open Trip Overland Flores 5D4N
              </span>
            </div>

            {/* Dark Pricing Summary Card */}
            <div className="mx-4 md:mx-5 mb-4 md:mb-5 bg-primary dark:bg-[#001012] rounded-2xl p-5 text-white border border-primary/10 dark:border-white/10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-[10px] text-white/50 font-bold uppercase tracking-widest block mb-1">
                    Total Pembayaran
                  </span>
                  <span className="text-xl md:text-2xl font-black text-white/80">
                    Rp{" "}
                    {(() => {
                      const priceStr = overlandTiers[activeTier]?.price || "0";
                      const priceNum =
                        parseInt(
                           priceStr.replace(/\./g, "").replace(/,/g, ""),
                        ) || 0;
                      const total = priceNum * openTripPax;
                      return total ? total.toLocaleString("id-ID") : "-";
                    })()}
                  </span>
                  <span className="text-sm text-white/50"> /pax</span>
                </div>
              </div>
            </div>
          </div>
          {/* Right Box: Facilities & Destinations */}
          <div className="md:col-span-3 bg-white dark:bg-white/5 rounded-[32px] p-6 md:p-8 border border-gray-100 dark:border-white/10 shadow-xl shadow-primary/5 flex flex-col justify-between animate-smoothReveal" style={{ animationDelay: '80ms' }}>
            <div>
              <span className="text-[10px] font-bold text-primary/40 dark:text-white/40 uppercase tracking-widest mb-1 block">
                Detail Paket: {activeTier}
              </span>

              {/* Tab Selector */}
              <div className="flex overflow-x-auto gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl mb-6 scrollbar-hide">
                {[
                  {
                    id: "include",
                    label: "Include",
                    icon: FaCheckCircle,
                    color: "text-emerald-500",
                  },
                  {
                    id: "exclude",
                    label: "Exclude",
                    icon: FaTimesCircle,
                    color: "text-red-500",
                  },
                  {
                    id: "itinerary",
                    label: "Itinerary",
                    icon: FaRoute,
                    color: "text-blue-500",
                  },
                  {
                    id: "terms",
                    label: "Syarat",
                    icon: FaClipboardList,
                    color: "text-purple-500",
                  },
                  {
                    id: "faq",
                    label: "FAQ",
                    icon: FaQuestionCircle,
                    color: "text-amber-500",
                  },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setOpenFaqIndex(null);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] md:text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? "bg-white dark:bg-white/10 text-primary dark:text-white shadow-sm"
                          : "text-primary/60 dark:text-white/60 hover:text-primary dark:hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`${isActive ? tab.color : "text-primary/40 dark:text-white/40"} text-xs md:text-sm shrink-0`}
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Contents */}
              <div className="min-h-[220px]">
                {/* 1. Include Tab */}
                {activeTab === "include" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {overlandTiers[activeTier]?.includeList &&
                    overlandTiers[activeTier].includeList.length > 0
                      ? overlandTiers[activeTier].includeList.map(
                          (service, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                            >
                              <FaCheckCircle className="text-secondary text-base flex-shrink-0 mt-0.5" />
                              <span>{service}</span>
                            </div>
                          ),
                        )
                      : // Fallback to legacy facilities list
                        Object.entries(
                          overlandTiers[activeTier]?.facilities || {},
                        ).map(([key, value]) => {
                          if (key === "durasi") return null;
                          if (!value) return null;
                          return (
                            <div
                              key={key}
                              className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                            >
                              <FaCheckCircle className="text-secondary text-base flex-shrink-0 mt-0.5" />
                              <span>
                                <strong className="capitalize text-primary dark:text-white font-extrabold">
                                  {key}:{" "}
                                </strong>
                                {value}
                              </span>
                            </div>
                          );
                        })}
                  </div>
                )}

                {/* 2. Exclude Tab */}
                {activeTab === "exclude" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {(overlandTiers[activeTier]?.excludeList &&
                    overlandTiers[activeTier].excludeList.length > 0
                      ? overlandTiers[activeTier].excludeList
                      : [
                          "Tiket pesawat PP ke lokasi meeting point",
                          "Pengeluaran pribadi peserta",
                          "Tips guide & driver (sukarela)",
                          "Makan & minum di luar itinerary",
                        ]
                    ).map((exc, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                      >
                        <FaTimesCircle className="text-gray-400 dark:text-white/30 text-base flex-shrink-0 mt-0.5" />
                        <span>{exc}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. Itinerary Tab */}
                {activeTab === "itinerary" && (
                  <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                    {(overlandTiers[activeTier]?.itineraryList &&
                    overlandTiers[activeTier].itineraryList.length > 0
                      ? overlandTiers[activeTier].itineraryList
                      : [
                          {
                            day: "Hari 1",
                            desc: "Penjemputan di meeting point, perjalanan ke destinasi, dan check-in penginapan.",
                          },
                          {
                            day: "Hari 2",
                            desc: "Wisata ke destinasi utama, hunting foto, dan menikmati sunset.",
                          },
                          {
                            day: "Hari 3",
                            desc: "Sarapan pagi, belanja oleh-oleh, dan transfer menuju bandara/lokasi selesai.",
                          },
                        ]
                    ).map((itineraryItem, idx) => (
                      <div key={idx} className="relative pl-6">
                        <div className="absolute -left-[15px] top-0 w-6 h-6 rounded-full bg-secondary border-4 border-white dark:border-[#001012] flex items-center justify-center shadow-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-white" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-secondary uppercase tracking-wider mb-0.5">
                            {itineraryItem.day || `Hari ${idx + 1}`}
                          </h4>
                          <p className="text-[11px] md:text-xs text-primary/80 dark:text-white/80 font-medium leading-relaxed">
                            {itineraryItem.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. Syarat & Ketentuan Tab */}
                {activeTab === "terms" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {(overlandTiers[activeTier]?.termsList &&
                    overlandTiers[activeTier].termsList.length > 0
                      ? overlandTiers[activeTier].termsList
                      : [
                          "Pendaftaran terbuka untuk umum (1 orang bisa join).",
                          "Uang muka (DP) minimal 50% saat melakukan booking slot.",
                          "Pelunasan paling lambat dilakukan H-3 sebelum jadwal keberangkatan.",
                        ]
                    ).map((term, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                      >
                        <FaClipboardList className="text-secondary text-base flex-shrink-0 mt-0.5" />
                        <span>{term}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 5. FAQ Tab */}
                {activeTab === "faq" && (
                  <div className="flex flex-col gap-3 animate-fadeIn">
                    {(overlandTiers[activeTier]?.faqList &&
                    overlandTiers[activeTier].faqList.length > 0
                      ? overlandTiers[activeTier].faqList
                      : [
                          {
                            q: "Kapan open trip ini pasti berangkat?",
                            a: "Open trip kami dijamin pasti jalan (guaranteed departure) setiap hari jadwal keberangkatan terdaftar.",
                          },
                          {
                            q: "Apakah ramah untuk traveler solo?",
                            a: "Tentu saja! Sebagian besar peserta kami adalah solo traveler.",
                          },
                        ]
                    ).map((faqItem, idx) => {
                      const isOpen = openFaqIndex === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                        >
                          <button
                            onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                            className="w-full flex items-center justify-between p-3.5 text-left font-bold text-[11px] md:text-xs text-primary dark:text-white bg-gray-50/50 dark:bg-white/5 hover:bg-gray-100/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <span className="pr-4">{faqItem.q}</span>
                            {isOpen ? (
                              <FaChevronUp
                                className="text-secondary shrink-0"
                                size={10}
                              />
                            ) : (
                              <FaChevronDown
                                className="text-primary/40 dark:text-white/40 shrink-0"
                                size={10}
                              />
                            )}
                          </button>
                          {isOpen && (
                            <div className="p-3.5 bg-white dark:bg-transparent text-[11px] md:text-xs text-primary/70 dark:text-white/70 leading-relaxed border-t border-gray-100 dark:border-white/10">
                              {faqItem.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Destinations list */}
            <div>
              <hr className="my-6 border-gray-100 dark:border-white/10" />
              <div className="flex items-center gap-2 mb-3">
                <FaMapMarkerAlt
                  className="text-primary dark:text-white/60"
                  size={14}
                />
                <h4 className="text-xs md:text-sm font-bold text-primary dark:text-white">
                  Destinasi
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {overlandTiers[activeTier]?.destinations &&
                overlandTiers[activeTier].destinations.length > 0 ? (
                  overlandTiers[activeTier].destinations.map((dest, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-primary dark:text-white/80 rounded-full text-xs font-bold transition-colors border border-gray-100/50 dark:border-white/5"
                    >
                      {dest}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-400 dark:text-white/40 italic">
                    Belum ada destinasi ditentukan
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <a
                href="https://drive.google.com/drive/folders/1rsYBDMTeipcMT_h42wseG7cUpZPsDOS_"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10 text-primary dark:text-white/90 border border-gray-200 dark:border-white/10 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <FaRegCalendarAlt size={16} /> Cek Jadwal
              </a>
              <button
                onClick={handleOpenTripWhatsAppClick}
                className="flex-[2] bg-secondary hover:bg-orange-400 text-primary font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer relative z-10"
              >
                <FaWhatsapp size={20} /> Booking via WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Compare Toggle */}
        {/* <div className="text-center my-8">
          <button
            onClick={() => setShowCompare(!showCompare)}
            className="text-sm font-bold text-primary dark:text-white underline decoration-dashed decoration-primary/30 hover:decoration-primary transition-all flex items-center justify-center gap-2 mx-auto"
          >
            {showCompare
              ? "✕ Sembunyikan semua kelas"
              : "Bandingkan semua kelas"}
          </button>
        </div> */}

        {/* Compare Table */}
        {/* {showCompare && (
          <div className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/10 shadow-xl overflow-hidden mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-primary dark:text-white uppercase bg-slate-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                  <tr>
                    <th className="px-6 py-4 font-bold rounded-tl-[32px]">
                      Fasilitas
                    </th>
                    <th className="px-6 py-4 text-center">Standar</th>
                    <th className="px-6 py-4 text-center">
                      Middle{" "}
                      <span className="ml-1 px-2 py-0.5 bg-orange-400 text-white rounded-full text-[8px] font-bold">
                        Best Seller
                      </span>
                    </th>
                    <th className="px-6 py-4 text-center rounded-tr-[32px]">
                      Exclusive{" "}
                      <span className="ml-1 px-2 py-0.5 bg-purple-500 text-white rounded-full text-[8px] font-bold">
                        Premium
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10 text-center text-gray-500 dark:text-white/60">
                  <tr>
                    <td className="px-6 py-4 font-bold text-left text-primary dark:text-white/80">
                      Penginapan
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Standar"]?.facilities?.penginapan || "-"}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary dark:text-white">
                      {overlandTiers["Middle"]?.facilities?.penginapan || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Exclusive"]?.facilities?.penginapan ||
                        "-"}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-bold text-left text-primary dark:text-white/80">
                      Transportasi
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Standar"]?.facilities?.transportasi ||
                        "-"}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary dark:text-white">
                      {overlandTiers["Middle"]?.facilities?.transportasi || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Exclusive"]?.facilities?.transportasi ||
                        "-"}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-bold text-left text-primary dark:text-white/80">
                      Konsumsi
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Standar"]?.facilities?.konsumsi || "-"}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary dark:text-white">
                      {overlandTiers["Middle"]?.facilities?.konsumsi || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Exclusive"]?.facilities?.konsumsi || "-"}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-bold text-left text-primary dark:text-white/80">
                      Pemandu
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Standar"]?.facilities?.pemandu || "-"}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary dark:text-white">
                      {overlandTiers["Middle"]?.facilities?.pemandu || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Exclusive"]?.facilities?.pemandu || "-"}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-bold text-left text-primary dark:text-white/80">
                      Durasi
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Standar"]?.facilities?.durasi || "-"}
                    </td>
                    <td className="px-6 py-4 font-bold text-primary dark:text-white">
                      {overlandTiers["Middle"]?.facilities?.durasi || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {overlandTiers["Exclusive"]?.facilities?.durasi || "-"}
                    </td>
                  </tr>
                  <tr className="bg-slate-50/50 dark:bg-white/[0.02]">
                    <td className="px-6 py-5 font-black text-left text-primary dark:text-white">
                      Harga/pax
                    </td>
                    <td className="px-6 py-5 font-black text-primary/70 dark:text-white/70">
                      Rp {formatPrice(overlandTiers["Standar"]?.price || "-")}
                    </td>
                    <td className="px-6 py-5 font-black text-secondary">
                      Rp {formatPrice(overlandTiers["Middle"]?.price || "-")}
                    </td>
                    <td className="px-6 py-5 font-black text-primary/70 dark:text-white/70">
                      Rp {formatPrice(overlandTiers["Exclusive"]?.price || "-")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )} */}
      </div>
    );
  }

  const currentPrivate = overlandPrivateData[
    activeDuration ? activeDuration.toUpperCase().trim() : ""
  ] || {
    services: [],
    destinations: [],
    note: "",
  };
  const durations =
    Object.keys(overlandPrivateData).length > 0
      ? Object.keys(overlandPrivateData)
      : ["2D1N", "3D2N", "4D3N", "5D4N", "6D5N"];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <span className="text-[10px] font-black text-primary/40 dark:text-white/40 uppercase tracking-widest block mb-4">
          PILIH DURASI
        </span>
        <div className="flex flex-wrap gap-3">
          {durations.map((dur) => (
            <button
              key={dur}
              onClick={() => setActiveDuration(dur)}
              className={`px-6 py-2.5 min-w-[80px] rounded-full text-[12px] font-black transition-all shadow-md cursor-pointer ${
                activeDuration === dur
                  ? "bg-secondary text-primary scale-105"
                  : "bg-white dark:bg-white/5 text-primary/60 dark:text-white/60 border border-gray-100 dark:border-white/10 hover:bg-gray-50"
              }`}
            >
              {dur}
            </button>
          ))}
        </div>
      </div>
      {/* Price Calculator and Tier Table Section */}
      <div className="bg-white dark:bg-white/5 rounded-[32px] p-6 md:p-8 border border-gray-100 dark:border-white/10 shadow-sm mb-8">
        <div className="flex items-center gap-3 mb-6">
          <FaUsers className="text-secondary" size={18} />
          <h3 className="text-base md:text-lg font-bold text-primary dark:text-white">
            Estimasi Harga & Pilihan Akomodasi
          </h3>
        </div>

        {/* Pricing Calculator row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-end">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 dark:text-white/40 uppercase tracking-wider mb-2">
              Kelas Penginapan (Akomodasi)
            </label>
            <select
              value={selectedPrivateClass}
              onChange={(e) => setSelectedPrivateClass(e.target.value)}
              className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all cursor-pointer font-bold"
            >
              <option value="Standar" className="text-primary dark:text-dark">
                Standar (Homestay / Guest House)
              </option>
              <option
                value="Middle Exclusive"
                className="text-primary dark:text-dark"
              >
                Middle Exclusive (Hotel Bintang 3)
              </option>
              <option value="Akomodasi" className="text-primary dark:text-dark">
                Akomodasi (Hotel Bintang 4/5)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-400 dark:text-white/40 uppercase tracking-wider mb-2">
              Jumlah Peserta (Pax)
            </label>
            <select
              value={selectedPrivatePax}
              onChange={(e) => setSelectedPrivatePax(Number(e.target.value))}
              className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all cursor-pointer font-bold"
            >
              {[...Array(10)].map((_, i) => (
                <option
                  key={i + 1}
                  value={i + 1}
                  className="text-primary dark:text-dark"
                >
                  {i + 1} Pax
                </option>
              ))}
              <option value={11} className="text-primary dark:text-dark">
                11 Pax+
              </option>
            </select>
          </div>

          <div className="bg-[#edf3f3]/50 dark:bg-white/5 p-4 rounded-2xl border border-primary/10 dark:border-white/5 flex flex-col justify-center text-center">
            <span className="text-[10px] text-gray-400 dark:text-white/40 uppercase font-bold tracking-wider mb-1">
              Estimasi Harga
            </span>
            <p className="text-2xl font-black text-primary dark:text-white">
              {formatPrice(getEstimatedPrice())}{" "}
              <span className="text-[10px] text-gray-400 dark:text-white/40 font-bold uppercase">
                / Pax
              </span>
            </p>
          </div>
        </div>

        {/* Pricing comparison table collapsible toggle */}
        <div>
          <button
            onClick={() => setShowPrivateTable(!showPrivateTable)}
            className="text-xs font-bold text-primary dark:text-white underline decoration-dashed decoration-primary/30 hover:decoration-primary transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {showPrivateTable
              ? "✕ Sembunyikan Tabel Harga Lengkap"
              : "ℹ Lihat Tabel Harga Lengkap untuk Semua Peserta"}
          </button>

          {showPrivateTable && (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-100 dark:border-white/10 scrollbar-hide">
              <table className="w-full text-xs text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="bg-[#edf3f3] dark:bg-white/5 border-b border-gray-100 dark:border-white/10 text-primary dark:text-white font-bold uppercase tracking-wider">
                    <th className="px-4 py-3 text-center rounded-tl-2xl">
                      Jumlah Pax
                    </th>
                    <th className="px-4 py-3 text-center">Standar</th>
                    <th className="px-4 py-3 text-center">Middle Exclusive</th>
                    <th className="px-4 py-3 text-center rounded-tr-2xl">
                      Akomodasi / Luxury
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10 text-center text-gray-600 dark:text-white/80">
                  {[
                    "1 Pax",
                    "2 Pax",
                    "3 Pax",
                    "4 Pax",
                    "5 Pax",
                    "6 Pax",
                    "7 Pax",
                    "8 Pax",
                    "9 Pax",
                    "10 Pax",
                    "11 Pax+",
                  ].map((label, idx) => {
                    const isSelected =
                      selectedPrivatePax === idx + 1 ||
                      (idx === 10 && selectedPrivatePax >= 11);
                    return (
                      <tr
                        key={idx}
                        className={`transition-colors ${
                          isSelected
                            ? "bg-secondary/15 font-black text-primary dark:text-white"
                            : "hover:bg-gray-50/50 dark:hover:bg-white/[0.02]"
                        }`}
                      >
                        <td className="px-4 py-2.5 font-bold border-r border-gray-100 dark:border-white/5">
                          {label}
                        </td>
                        <td className="px-4 py-2.5 border-r border-gray-100 dark:border-white/5">
                          {formatPrice(getPriceForPax("Standar", idx))}
                        </td>
                        <td className="px-4 py-2.5 border-r border-gray-100 dark:border-white/5">
                          {formatPrice(getPriceForPax("Middle Exclusive", idx))}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatPrice(getPriceForPax("Akomodasi", idx))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <div key={activeDuration} className="grid grid-cols-1 md:grid-cols-5 gap-6 items-stretch mb-8">
        {/* Left Card: Inclusions & Destinations */}
        <div className="md:col-span-3 bg-white dark:bg-white/5 rounded-[32px] p-6 md:p-8 border border-gray-100 dark:border-white/10 shadow-xl flex flex-col justify-between animate-smoothReveal">
          <div>
            <span className="text-[10px] font-bold text-primary/40 dark:text-white/40 uppercase tracking-widest mb-1 block">
              Detail Paket Private: {activeDuration}
            </span>

            {/* Tab Selector */}
            <div className="flex overflow-x-auto gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl mb-6 scrollbar-hide">
              {[
                {
                  id: "include",
                  label: "Include",
                  icon: FaCheckCircle,
                  color: "text-emerald-500",
                },
                {
                  id: "exclude",
                  label: "Exclude",
                  icon: FaTimesCircle,
                  color: "text-red-500",
                },
                {
                  id: "itinerary",
                  label: "Itinerary",
                  icon: FaRoute,
                  color: "text-blue-500",
                },
                {
                  id: "terms",
                  label: "Syarat",
                  icon: FaClipboardList,
                  color: "text-purple-500",
                },
                {
                  id: "faq",
                  label: "FAQ",
                  icon: FaQuestionCircle,
                  color: "text-amber-500",
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setOpenFaqIndex(null);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] md:text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-white dark:bg-white/10 text-primary dark:text-white shadow-sm"
                        : "text-primary/60 dark:text-white/60 hover:text-primary dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`${isActive ? tab.color : "text-primary/40 dark:text-white/40"} text-xs md:text-sm shrink-0`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="min-h-[220px]">
              {/* 1. Include Tab */}
              {activeTab === "include" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {currentPrivate.services &&
                  currentPrivate.services.length > 0 ? (
                    currentPrivate.services.map((service, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                      >
                        <FaCheckCircle className="text-secondary text-base flex-shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Belum ada data include untuk paket ini.
                    </p>
                  )}
                </div>
              )}

              {/* 2. Exclude Tab */}
              {activeTab === "exclude" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {(currentPrivate.excludeList &&
                  currentPrivate.excludeList.length > 0
                    ? currentPrivate.excludeList
                    : [
                        "Tiket pesawat PP ke lokasi meeting point",
                        "Pengeluaran pribadi peserta",
                        "Tips guide & driver (sukarela)",
                        "Makan & minum di luar itinerary",
                      ]
                  ).map((exc, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                    >
                      <FaTimesCircle className="text-gray-400 dark:text-white/30 text-base flex-shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 3. Itinerary Tab */}
              {activeTab === "itinerary" && (
                <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                  {(currentPrivate.itineraryList &&
                  currentPrivate.itineraryList.length > 0
                    ? currentPrivate.itineraryList
                    : [
                        {
                          day: "Hari 1",
                          desc: "Penjemputan di meeting point, perjalanan ke destinasi, dan check-in penginapan.",
                        },
                        {
                          day: "Hari 2",
                          desc: "Wisata ke destinasi utama, hunting foto, dan menikmati sunset.",
                        },
                        {
                          day: "Hari 3",
                          desc: "Sarapan pagi, belanja oleh-oleh, dan transfer menuju bandara/lokasi selesai.",
                        },
                      ]
                  ).map((itineraryItem, idx) => (
                    <div key={idx} className="relative pl-6">
                      <div className="absolute -left-[15px] top-0 w-6 h-6 rounded-full bg-secondary border-4 border-white dark:border-[#001012] flex items-center justify-center shadow-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-white" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-secondary uppercase tracking-wider mb-0.5">
                          {itineraryItem.day || `Hari ${idx + 1}`}
                        </h4>
                        <p className="text-[11px] md:text-xs text-primary/80 dark:text-white/80 font-medium leading-relaxed">
                          {itineraryItem.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. Syarat & Ketentuan Tab */}
              {activeTab === "terms" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {(currentPrivate.termsList &&
                  currentPrivate.termsList.length > 0
                    ? currentPrivate.termsList
                    : [
                        "Pendaftaran terbuka untuk umum (1 orang bisa join).",
                        "Uang muka (DP) minimal 50% saat melakukan booking slot.",
                        "Pelunasan paling lambat dilakukan H-3 sebelum jadwal keberangkatan.",
                      ]
                  ).map((term, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                    >
                      <FaClipboardList className="text-secondary text-base flex-shrink-0 mt-0.5" />
                      <span>{term}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 5. FAQ Tab */}
              {activeTab === "faq" && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  {(currentPrivate.faqList && currentPrivate.faqList.length > 0
                    ? currentPrivate.faqList
                    : [
                        {
                          q: "Kapan private trip ini berangkat?",
                          a: "Tanggal keberangkatan bebas ditentukan sendiri oleh peserta karena bersifat private.",
                        },
                        {
                          q: "Apakah sudah termasuk penginapan & makan?",
                          a: "Penginapan, transportasi private, dan makan disesuaikan dengan paket/kelas akomodasi yang dipilih.",
                        },
                      ]
                  ).map((faqItem, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className="border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                      >
                        <button
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-3.5 text-left font-bold text-[11px] md:text-xs text-primary dark:text-white bg-gray-50/50 dark:bg-white/5 hover:bg-gray-100/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <span className="pr-4">{faqItem.q}</span>
                          {isOpen ? (
                            <FaChevronUp
                              className="text-secondary shrink-0"
                              size={10}
                            />
                          ) : (
                            <FaChevronDown
                              className="text-primary/40 dark:text-white/40 shrink-0"
                              size={10}
                            />
                          )}
                        </button>
                        {isOpen && (
                          <div className="p-3.5 bg-white dark:bg-transparent text-[11px] md:text-xs text-primary/70 dark:text-white/70 leading-relaxed border-t border-gray-100 dark:border-white/10">
                            {faqItem.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <hr className="my-6 border-gray-100 dark:border-white/10" />
            <div className="flex items-center gap-2 mb-3">
              <FaMapMarkerAlt
                className="text-primary dark:text-white/60"
                size={14}
              />
              <h4 className="text-xs md:text-sm font-bold text-primary dark:text-white">
                Rute Destinasi
              </h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPrivate.destinations &&
              currentPrivate.destinations.length > 0 ? (
                currentPrivate.destinations.map((dest, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-primary dark:text-white/80 rounded-full text-xs font-bold transition-colors border border-gray-100/50 dark:border-white/5"
                  >
                    {dest}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-400 dark:text-white/40 italic">
                  Belum ada rute destinasi ditentukan
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Card: Note & Action */}
        <div className="md:col-span-2 bg-primary dark:bg-dark rounded-[32px] p-6 md:p-8 text-white relative overflow-hidden shadow-2xl flex flex-col justify-between max-h-[200px] animate-smoothReveal" style={{ animationDelay: '80ms' }}>
          <div className="relative z-10">
            <p className="text-sm text-white/80 leading-relaxed mb-6">
              Khusus private trip Itinerary dan destinasi bisa custom sesuai
              kebutuhan.
            </p>
          </div>
          <button
            onClick={handlePrivateWhatsAppClick}
            className="w-full mt-6 bg-secondary hover:bg-orange-400 text-primary font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <FaWhatsapp size={20} /> Booking Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripOverland;
