"use client";
import Image from "next/image";
import {
  FaMapMarkerAlt,
  FaWhatsapp,
  FaUsers,
  FaCheckCircle,
  FaStar,
  FaTimesCircle,
  FaRoute,
  FaClipboardList,
  FaQuestionCircle,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import Papa from "papaparse";

const TripDarat = ({ activeSubCategory }) => {
  const [trips, setTrips] = useState([]);
  const [isLoadingDaratOpen, setIsLoadingDaratOpen] = useState(true);
  const [daratDestinations, setDaratDestinations] = useState([]);
  const [daratPrivatePricing, setDaratPrivatePricing] = useState({});
  const [activeDest, setActiveDest] = useState("");
  const [activeDaratPrivateDuration, setActiveDaratPrivateDuration] =
    useState("");
  const [paxCount, setPaxCount] = useState(1);
  const [activeTab, setActiveTab] = useState("include");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [selectedOpenTripForModal, setSelectedOpenTripForModal] =
    useState(null);
  const [modalActiveTab, setModalActiveTab] = useState("include");
  const [modalOpenFaqIndex, setModalOpenFaqIndex] = useState(null);

  const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_API_URL;

  useEffect(() => {
    const fetchDaratData = async () => {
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
            // 1. Fetch Darat Open
            const openTripsFiltered = tripsRaw.filter(
              (item) => item.id && item.title && item.category && item.category.toLowerCase().trim() === "darat" && item.trip_type && item.trip_type.toLowerCase().trim() === "open"
            );

            const processedOpenTrips = openTripsFiltered.map((item) => {
              const include = item.includes
                ? item.includes.split(";").map((x) => x.trim()).filter(Boolean)
                : [];
              const exclude = item.excludes
                ? item.excludes.split(";").map((x) => x.trim()).filter(Boolean)
                : [];
              const itinerary = item.itinerary
                ? item.itinerary.split(";").map((x) => {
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
              const terms = item.terms
                ? item.terms.split(";").map((x) => x.trim()).filter(Boolean)
                : [];
              const faq = item.faq
                ? item.faq.split(";").map((x) => {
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

              return {
                id: item.id,
                title: item.title,
                duration: item.duration,
                price: item.price,
                image: item.image_cover || "/hero-bg.jpeg",
                location: item.location || "Labuan Bajo",
                departure: item.departure || "Setiap Hari",
                subCategory: "Open Trip",
                include,
                exclude,
                itinerary,
                terms,
                faq,
              };
            });

            setTrips(processedOpenTrips);
            setIsLoadingDaratOpen(false);

            // 2. Fetch Darat Private
            const privateTripsFiltered = tripsRaw.filter(
              (item) => item.id && item.category && item.category.toLowerCase().trim() === "darat" && item.trip_type && item.trip_type.toLowerCase().trim() === "private"
            );

            if (privateTripsFiltered.length > 0) {
              const newDestinations = [];
              const newPricing = {};

              privateTripsFiltered.forEach((trip) => {
                const dest = trip.location || "Labuan Bajo";
                if (!newDestinations.includes(dest)) {
                  newDestinations.push(dest);
                }

                const durKey = trip.duration || "Sesuai Program";
                if (!newPricing[dest]) {
                  newPricing[dest] = {};
                }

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

                // Map pax prices from Private_Pricing sheet
                const paxPricing = {
                  1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0
                };

                if (privatePricingRaw && privatePricingRaw.length > 0) {
                  const matchedPricing = privatePricingRaw.filter((p) => p.trip_id === trip.id);
                  matchedPricing.forEach((p) => {
                    const paxNum = parseInt(p.pax_range);
                    if (paxNum >= 1 && paxNum <= 8) {
                      paxPricing[paxNum] = p.price;
                    }
                  });
                }

                newPricing[dest][durKey] = {
                  ...paxPricing,
                  duration: trip.duration || null,
                  image: trip.image_cover || null,
                  services: include.length > 0 ? include : null,
                  note: trip.description || null,
                  exclude: exclude.length > 0 ? exclude : null,
                  itinerary: itinerary.length > 0 ? itinerary : null,
                  terms: terms.length > 0 ? terms : null,
                  faq: faq.length > 0 ? faq : null,
                };
              });

              setDaratDestinations(newDestinations);
              setDaratPrivatePricing(newPricing);
              
              const defaultDest = newDestinations[0];
              setActiveDest(defaultDest);
              if (defaultDest && newPricing[defaultDest]) {
                const availableDurations = Object.keys(newPricing[defaultDest]);
                if (availableDurations.length > 0) {
                  setActiveDaratPrivateDuration(availableDurations[0]);
                }
              }
            }
          }
        }
      } catch (err) {
        console.error("Error fetching or parsing Darat data:", err);
      } finally {
        setIsLoadingDaratOpen(false);
      }
    };

    fetchDaratData();
  }, [CMS_API_URL]);

  const getPrice = (count) => {
    if (
      daratPrivatePricing[activeDest] &&
      activeDaratPrivateDuration &&
      daratPrivatePricing[activeDest][activeDaratPrivateDuration] &&
      daratPrivatePricing[activeDest][activeDaratPrivateDuration][count]
    ) {
      return parseInt(
        daratPrivatePricing[activeDest][activeDaratPrivateDuration][count],
      );
    }
    const defaultPricing = {
      1: 2800000,
      2: 1750000,
      3: 1350000,
      4: 1100000,
      5: 950000,
    };
    return defaultPricing[count] || 950000;
  };

  const getSavingsPercentage = () => {
    const price1 = getPrice(1);
    const priceN = getPrice(paxCount);
    if (price1 <= 0 || priceN <= 0) return 0;
    const pct = ((price1 - priceN) / price1) * 100;
    return Math.round(pct);
  };

  const handleWhatsAppClick = () => {
    const pricePerOrang = getPrice(paxCount);
    const totalPembayaran = pricePerOrang * paxCount;
    const duration = activeDaratPrivateDuration || "Sesuai Program";
    const message = `Halo, saya tertarik untuk memesan Private Trip Darat dengan detail berikut:

Destinasi: ${activeDest}
Durasi: ${duration}
Jumlah Peserta: ${paxCount} Pax
Investasi per Orang: Rp ${pricePerOrang.toLocaleString("id-ID")}
Total Pembayaran: Rp ${totalPembayaran.toLocaleString("id-ID")}

Mohon info ketersediaan slot dan langkah selanjutnya. Terima kasih!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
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

  const handleOpenTripWhatsAppClick = (trip) => {
    const message = `Halo, saya tertarik untuk memesan Open Trip Darat dengan detail berikut:

Paket: ${trip.title}
Bulan & Tgl: ${trip.bulanTanggal || "-"}
Durasi: ${trip.duration}
Harga: ${formatPrice(trip.price)} / Pax
Keberangkatan: ${trip.departure}

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const filteredTrips = trips.filter((t) => t.subCategory === "Open Trip");

  if (activeSubCategory === "Open Trip") {
    return (
      <>
        <div key={activeSubCategory} className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {isLoadingDaratOpen ? (
            // Skeleton Loaders
            [...Array(6)].map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[20px] overflow-hidden shadow-lg border border-gray-100 dark:border-white/10 p-3 md:p-4 animate-pulse flex flex-col h-full"
              >
                <div className="w-full h-32 md:h-44 bg-gray-200 dark:bg-white/10 rounded-xl mb-4"></div>
                <div className="h-4 md:h-5 bg-gray-200 dark:bg-white/10 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-full mb-1"></div>
                <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-5/6 mb-4"></div>
                <div className="mt-auto flex justify-between items-center pt-3 border-t border-gray-100 dark:border-white/5">
                  <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-1/3"></div>
                  <div className="h-6 md:h-8 bg-gray-200 dark:bg-white/10 rounded-lg w-1/4"></div>
                </div>
              </div>
            ))
          ) : filteredTrips.length > 0 ? (
            filteredTrips.map((trip, idx) => (
              <div
                key={trip.id}
                className="group bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[20px] overflow-hidden shadow-lg shadow-primary/5 border border-primary/5 dark:border-white/10 hover:border-secondary/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl flex flex-col h-full animate-smoothReveal"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="relative h-32 md:h-44 overflow-hidden">
                  <Image
                    src={trip.image}
                    alt={trip.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-2 left-2 md:top-3 md:left-3 flex gap-2">
                    <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-secondary text-primary font-bold text-[8px] md:text-[9px] rounded-full shadow-lg">
                      {trip.duration}
                    </span>
                  </div>
                </div>
                <div className="p-3 md:p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="text-sm md:text-lg font-bold text-primary dark:text-white mb-1 group-hover:text-secondary transition-colors line-clamp-1">
                      {trip.title}
                    </h3>
                    <p className="text-primary/60 dark:text-white/60 text-[9px] md:text-[11px] leading-relaxed mb-3 line-clamp-2">
                      {trip.description}
                    </p>
                    <div className="flex flex-row justify-between gap-1 md:gap-1.5 mb-1 md:mb-4">
                      <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[10px] text-gray-500 dark:text-white/40">
                        <FaMapMarkerAlt
                          className="text-secondary flex-shrink-0"
                          size={10}
                        />
                        <span className="line-clamp-1">{trip.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[10px] text-green-600 dark:text-green-400 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0" />
                        <span className="line-clamp-1">{trip.departure}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between pt-2 md:pt-3 border-t border-primary/5 dark:border-white/5 gap-2 md:gap-0 mt-auto">
                    <p className="text-[12px] md:text-[14px] font-extrabold text-primary dark:text-secondary">
                      {formatPrice(trip.price)}
                      <span className="text-[8px] md:text-[9px] font-medium text-gray-400 ml-1">
                        /pax
                      </span>
                    </p>
                    <div className="flex gap-1.5 md:gap-2">
                      <button
                        onClick={() => {
                          setSelectedOpenTripForModal(trip);
                          setModalActiveTab("include");
                          setModalOpenFaqIndex(null);
                        }}
                        className="flex items-center justify-center px-2 md:px-2.5 py-1.5 bg-gray-100 dark:bg-white/10 text-primary dark:text-white text-[9px] md:text-[10px] font-bold rounded-lg hover:bg-primary hover:text-white transition-all duration-300 shadow-sm cursor-pointer"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => handleOpenTripWhatsAppClick(trip)}
                        className="flex items-center justify-center gap-1 px-2 md:px-3 py-1.5 bg-primary dark:bg-white/20 text-white text-[9px] md:text-[10px] font-bold rounded-lg hover:bg-secondary hover:text-primary transition-all duration-300 shadow-sm cursor-pointer"
                      >
                        <FaWhatsapp
                          size={12}
                          className="md:w-[14px] md:h-[14px]"
                        />{" "}
                        Pesan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 md:col-span-3 text-center py-12">
              <p className="text-primary/50 dark:text-white/50 font-bold">
                Belum ada data trip tersedia.
              </p>
            </div>
          )}
        </div>

        {/* Detail Open Trip Modal */}
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
            selectedOpenTripForModal ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
          }`}
          onClick={() => setSelectedOpenTripForModal(null)}
        >
          {/* Modal Card */}
          <div
            className={`relative w-full max-w-2xl bg-white dark:bg-[#001012] rounded-[32px] overflow-hidden shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col h-[85vh] transition-all duration-500 ease-apple transform ${
              selectedOpenTripForModal ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {selectedOpenTripForModal && (
              <>
                {/* Close Button */}
                <button
                  onClick={() => setSelectedOpenTripForModal(null)}
                  className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/20 text-white hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer text-sm"
                >
                  ✕
                </button>

                {/* Header / Cover Image */}
                <div className="relative h-44 md:h-52 overflow-hidden flex-shrink-0">
                  <Image
                    src={selectedOpenTripForModal.image}
                    alt={selectedOpenTripForModal.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                    <span className="px-2 py-0.5 bg-secondary text-primary font-bold text-[9px] rounded-md uppercase tracking-wider w-fit mb-2">
                      {selectedOpenTripForModal.duration}
                    </span>
                    <h3 className="text-xl md:text-2xl font-black text-white uppercase">
                      {selectedOpenTripForModal.title}
                    </h3>
                    <p className="text-[10px] md:text-xs text-white/70 mt-1">
                      Keberangkatan: {selectedOpenTripForModal.departure} | Rp{" "}
                      {formatPrice(selectedOpenTripForModal.price)} / pax
                    </p>
                  </div>
                </div>

                {/* Tab Selector */}
                <div className="p-4 border-b border-gray-100 dark:border-white/10 flex-shrink-0">
                  <div className="flex overflow-x-auto gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl scrollbar-hide">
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
                      const isActive = modalActiveTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setModalActiveTab(tab.id)}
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
                </div>

                {/* Tab Contents - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                  {/* 1. Include Tab */}
                  {modalActiveTab === "include" && (
                    <div className="flex flex-col gap-3.5 animate-fadeIn">
                      {selectedOpenTripForModal.include &&
                      selectedOpenTripForModal.include.length > 0 ? (
                        selectedOpenTripForModal.include.map((service, idx) => (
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
                          Belum ada data include untuk destinasi ini.
                        </p>
                      )}
                    </div>
                  )}

                  {/* 2. Exclude Tab */}
                  {modalActiveTab === "exclude" && (
                    <div className="flex flex-col gap-3.5 animate-fadeIn">
                      {selectedOpenTripForModal.exclude &&
                      selectedOpenTripForModal.exclude.length > 0 ? (
                        selectedOpenTripForModal.exclude.map((exc, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                          >
                            <FaTimesCircle className="text-gray-400 dark:text-white/30 text-base flex-shrink-0 mt-0.5" />
                            <span>{exc}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-primary/40 dark:text-white/40 italic">
                          Belum ada data exclude untuk destinasi ini.
                        </p>
                      )}
                    </div>
                  )}

                  {/* 3. Itinerary Tab */}
                  {modalActiveTab === "itinerary" && (
                    <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                      {selectedOpenTripForModal.itinerary &&
                      selectedOpenTripForModal.itinerary.length > 0 ? (
                        selectedOpenTripForModal.itinerary.map((itineraryItem, idx) => (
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
                        ))
                      ) : (
                        <p className="text-xs text-primary/40 dark:text-white/40 italic pl-2 border-l-0">
                          Belum ada data itinerary untuk destinasi ini.
                        </p>
                      )}
                    </div>
                  )}

                  {/* 4. Syarat & Ketentuan Tab */}
                  {modalActiveTab === "terms" && (
                    <div className="flex flex-col gap-3.5 animate-fadeIn">
                      {selectedOpenTripForModal.terms &&
                      selectedOpenTripForModal.terms.length > 0 ? (
                        selectedOpenTripForModal.terms.map((term, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                          >
                            <FaClipboardList className="text-secondary text-base flex-shrink-0 mt-0.5" />
                            <span>{term}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-primary/40 dark:text-white/40 italic">
                          Belum ada data syarat & ketentuan untuk destinasi ini.
                        </p>
                      )}
                    </div>
                  )}

                  {/* 5. FAQ Tab */}
                  {modalActiveTab === "faq" && (
                    <div className="flex flex-col gap-3 animate-fadeIn">
                      {selectedOpenTripForModal.faq &&
                      selectedOpenTripForModal.faq.length > 0 ? (
                        selectedOpenTripForModal.faq.map((faqItem, idx) => {
                          const isOpen = modalOpenFaqIndex === idx;
                          return (
                            <div
                              key={idx}
                              className="border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                            >
                              <button
                                onClick={() =>
                                  setModalOpenFaqIndex(isOpen ? null : idx)
                                }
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
                        })
                      ) : (
                        <p className="text-xs text-primary/40 dark:text-white/40 italic">
                          Belum ada data FAQ untuk destinasi ini.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Booking Actions */}
                <div className="p-6 border-t border-gray-100 dark:border-white/10 flex gap-3 flex-shrink-0">
                  <button
                    onClick={() => setSelectedOpenTripForModal(null)}
                    className="flex-1 py-3.5 rounded-2xl border border-gray-200 dark:border-white/10 text-primary dark:text-white text-xs font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-all cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() =>
                      handleOpenTripWhatsAppClick(selectedOpenTripForModal)
                    }
                    className="flex-[2] py-3.5 rounded-2xl bg-secondary hover:bg-orange-400 text-primary text-xs font-black flex items-center justify-center gap-2 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] cursor-pointer"
                  >
                    <FaWhatsapp size={16} /> Hubungi via WhatsApp
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  if (daratDestinations.length === 0) {
    return (
      <div className="max-w-5xl mx-auto animate-pulse">
        {/* Destination Skeleton */}
        <div className="mb-6">
          <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-24 mb-3"></div>
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-8 bg-gray-200 dark:bg-white/10 rounded-full w-20"
              ></div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column Skeleton */}
          <div className="bg-white dark:bg-white/5 rounded-[32px] p-6 border border-gray-100 dark:border-white/10 shadow-xl h-[280px] flex flex-col justify-between">
            <div className="h-6 bg-gray-200 dark:bg-white/10 rounded w-1/3 mb-6"></div>
            <div className="flex gap-2 mb-8">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-10 bg-gray-200 dark:bg-white/10 rounded-xl w-10"
                ></div>
              ))}
            </div>
            <div className="h-20 bg-gray-200 dark:bg-white/10 rounded-[24px]"></div>
          </div>

          {/* Right Column Skeleton */}
          <div className="bg-white dark:bg-white/5 rounded-[32px] p-6 border border-gray-100 dark:border-white/10 shadow-xl h-[280px] flex flex-col justify-between">
            <div className="flex flex-col items-center justify-center flex-1">
              <div className="w-12 h-12 bg-gray-200 dark:bg-white/10 rounded-full mb-4"></div>
              <div className="h-5 bg-gray-200 dark:bg-white/10 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-3/4 mb-1"></div>
              <div className="h-3 bg-gray-200 dark:bg-white/10 rounded w-2/3"></div>
            </div>
            <div className="h-12 bg-gray-200 dark:bg-white/10 rounded-[24px]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Destination Selection */}
      <div className="mb-6 animate-fadeIn">
        <span className="text-[10px] font-bold text-primary/40 dark:text-white/40 uppercase tracking-widest block mb-3">
          Pilih Destinasi
        </span>
        <div className="flex flex-wrap gap-2">
          {daratDestinations.map((dest) => (
            <button
              key={dest}
              onClick={() => {
                setActiveDest(dest);
                setActiveTab("include");
                setOpenFaqIndex(null);
                if (daratPrivatePricing[dest]) {
                  const availableDurations = Object.keys(
                    daratPrivatePricing[dest],
                  );
                  if (availableDurations.length > 0) {
                    setActiveDaratPrivateDuration(availableDurations[0]);
                  }
                }
              }}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold transition-all shadow-sm cursor-pointer ${
                activeDest === dest
                  ? "bg-primary text-white shadow-md"
                  : "bg-white dark:bg-white/5 text-primary/60 dark:text-white/60 border border-gray-100 dark:border-white/10 hover:bg-gray-50 hover:shadow-md"
              }`}
            >
              {dest}
            </button>
          ))}
        </div>
      </div>

      <div key={activeDest} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-white/5 rounded-[32px] p-6 border border-gray-100 dark:border-white/10 shadow-xl shadow-primary/5 relative animate-smoothReveal">
          {daratPrivatePricing[activeDest]?.[activeDaratPrivateDuration]
            ?.image && (
            <div className="relative w-full h-44 md:h-52 rounded-2xl overflow-hidden mb-6 shadow-sm border border-gray-100 dark:border-white/10">
              <Image
                src={
                  daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                    .image
                }
                alt={activeDest}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          )}

          {/* Duration Selector */}
          {daratPrivatePricing[activeDest] &&
            Object.keys(daratPrivatePricing[activeDest]).length > 0 && (
              <div className="mb-6">
                <span className="text-[10px] font-bold text-primary/40 dark:text-white/40 uppercase tracking-widest block mb-2">
                  Pilih Durasi
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(daratPrivatePricing[activeDest]).map((dur) => (
                    <button
                      key={dur}
                      onClick={() => setActiveDaratPrivateDuration(dur)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        activeDaratPrivateDuration === dur
                          ? "bg-secondary text-primary border-secondary shadow-md scale-105"
                          : "bg-transparent text-primary/50 dark:text-white/40 border-gray-200 dark:border-white/10 hover:border-primary/30 dark:hover:border-white/30 hover:text-primary dark:hover:text-white"
                      }`}
                    >
                      {dur}
                    </button>
                  ))}
                </div>
              </div>
            )}

          <div className="flex items-center gap-3 mb-6 ">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary dark:text-secondary">
              <FaUsers size={16} />
            </div>
            <span className="text-sm font-bold text-primary dark:text-white">
              Jumlah Peserta
            </span>
            {/* Hemat persen badge di pojok kanan atas */}
            {getSavingsPercentage() > 0 && (
              <span className="absolute top-4 right-4 bg-secondary/80 text-primary font-black text-[12px] px-2.5 py-1 rounded-full shadow-md z-20 animate-pulse">
                Hemat {getSavingsPercentage()}%
              </span>
            )}
          </div>

          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
            {[1, 2, 3, 4, 5, 6, 7, 8]
              .filter(
                (num) =>
                  daratPrivatePricing[activeDest] &&
                  activeDaratPrivateDuration &&
                  daratPrivatePricing[activeDest][activeDaratPrivateDuration] &&
                  daratPrivatePricing[activeDest][activeDaratPrivateDuration][
                    num
                  ] > 0,
              )
              .map((num) => (
                <button
                  key={num}
                  onClick={() => setPaxCount(num)}
                  className={`min-w-[40px] h-10 rounded-xl font-bold transition-all shadow-sm ${
                    paxCount === num
                      ? "bg-primary text-white shadow-md scale-110"
                      : "bg-gray-100 dark:bg-white/5 text-primary/40 dark:text-white/40 hover:bg-gray-200"
                  }`}
                >
                  {num}
                </button>
              ))}
          </div>
          <div className="bg-primary dark:bg-dark rounded-[24px] p-6 text-white relative overflow-hidden shadow-2xl">
            {/* Total Pembayaran */}
            <div className="flex justify-between items-end relative z-10 mb-4">
              <div>
                <p className="text-[10px] text-white/40 uppercase font-bold mb-1">
                  Total Pembayaran
                </p>
                <p className="text-lg font-bold text-white/70">
                  Rp {(getPrice(paxCount) * paxCount).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-white/20">
                  ×{paxCount}
                </span>
                <p className="text-[9px] text-white/60 mt-1 uppercase tracking-widest font-bold">
                  Peserta
                </p>
              </div>
            </div>

            {/* Line Indikator (Participant Progress) */}
            <div className="relative z-10 mt-5 mb-4">
              <div className="flex justify-between text-[9px] text-white/40 uppercase font-bold mb-1">
                <span>Rasio Kapasitas</span>
                <span>{paxCount} / 8 Orang</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${(paxCount / 8) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Harga Per Orang (Highlighted) */}
            <div className="border-t border-white/10 pt-4 relative z-10 flex justify-between items-center">
              <span className="text-[10px] text-white/40 uppercase font-bold">
                Invest Per Orang
              </span>
              <span className="text-xl sm: text-2xl font-black text-secondary">
                Rp {getPrice(paxCount).toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col h-full gap-4 animate-smoothReveal" style={{ animationDelay: '80ms' }}>
          <div className="flex-1 bg-white dark:bg-white/5 rounded-[32px] p-6 border border-gray-100 dark:border-white/10 shadow-xl flex flex-col justify-between text-left">
            <div>
              <span className="text-[10px] font-bold text-primary/40 dark:text-white/40 uppercase tracking-widest mb-1 block">
                Detail Paket: {activeDest}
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
                      onClick={() => setActiveTab(tab.id)}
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

              {/* Tab Contentsss */}
              <div className="min-h-[220px]">
                {/* 1. Include Tab */}
                {activeTab === "include" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {daratPrivatePricing[activeDest]?.[
                      activeDaratPrivateDuration
                    ]?.services &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .services.length > 0 ? (
                      daratPrivatePricing[activeDest][
                        activeDaratPrivateDuration
                      ].services.map((service, idx) => (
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
                        Belum ada data include untuk destinasi ini.
                      </p>
                    )}
                  </div>
                )}

                {/* 2. Exclude Tab */}
                {activeTab === "exclude" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {daratPrivatePricing[activeDest]?.[
                      activeDaratPrivateDuration
                    ]?.exclude &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .exclude.length > 0 ? (
                      daratPrivatePricing[activeDest][
                        activeDaratPrivateDuration
                      ].exclude.map((exc, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                        >
                          <FaTimesCircle className="text-gray-400 dark:text-white/30 text-base flex-shrink-0 mt-0.5" />
                          <span>{exc}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-primary/40 dark:text-white/40 italic">
                        Belum ada data exclude untuk destinasi ini.
                      </p>
                    )}
                  </div>
                )}

                {/* 3. Itinerary Tab */}
                {activeTab === "itinerary" && (
                  <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                    {daratPrivatePricing[activeDest]?.[
                      activeDaratPrivateDuration
                    ]?.itinerary &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .itinerary.length > 0 ? (
                      daratPrivatePricing[activeDest][
                        activeDaratPrivateDuration
                      ].itinerary.map((itineraryItem, idx) => (
                        <div key={idx} className="relative pl-6">
                          {/* Timeline dot */}
                          <div className="absolute -left-[15px] top-0 w-6 h-6 rounded-full bg-secondary border-4 border-white dark:border-white/5 flex items-center justify-center shadow-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-white" />
                          </div>

                          {/* Timeline content */}
                          <div>
                            <h4 className="text-xs font-black text-secondary uppercase tracking-wider mb-0.5">
                              {itineraryItem.day || `Hari ${idx + 1}`}
                            </h4>
                            <p className="text-[11px] md:text-xs text-primary/80 dark:text-white/80 font-medium leading-relaxed">
                              {itineraryItem.desc}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-primary/40 dark:text-white/40 italic pl-2 border-l-0">
                        Belum ada data itinerary untuk destinasi ini.
                      </p>
                    )}
                  </div>
                )}

                {/* 4. Syarat & Ketentuan Tab */}
                {activeTab === "terms" && (
                  <div className="flex flex-col gap-3.5 animate-fadeIn">
                    {daratPrivatePricing[activeDest]?.[
                      activeDaratPrivateDuration
                    ]?.terms &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .terms.length > 0 ? (
                      daratPrivatePricing[activeDest][
                        activeDaratPrivateDuration
                      ].terms.map((term, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                        >
                          <FaClipboardList className="text-secondary text-base flex-shrink-0 mt-0.5" />
                          <span>{term}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-primary/40 dark:text-white/40 italic">
                        Belum ada data syarat & ketentuan untuk destinasi ini.
                      </p>
                    )}
                  </div>
                )}

                {/* 5. FAQ Tab */}
                {activeTab === "faq" && (
                  <div className="flex flex-col gap-3 animate-fadeIn">
                    {daratPrivatePricing[activeDest]?.[
                      activeDaratPrivateDuration
                    ]?.faq &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .faq.length > 0 ? (
                      daratPrivatePricing[activeDest][
                        activeDaratPrivateDuration
                      ].faq.map((faqItem, idx) => {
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
                      })
                    ) : (
                      <p className="text-xs text-primary/40 dark:text-white/40 italic">
                        Belum ada data FAQ untuk destinasi ini.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-white/10">
              <div className="flex items-center gap-2.5 text-xs text-primary/50 dark:text-white/50 font-semibold italic">
                <FaStar className="text-secondary text-sm flex-shrink-0 animate-pulse" />
                <span>
                  {(daratPrivatePricing[activeDest]?.[
                    activeDaratPrivateDuration
                  ] &&
                    daratPrivatePricing[activeDest][activeDaratPrivateDuration]
                      .note) ||
                    "Itinerary bisa dikustomisasi sesuai keinginan"}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={handleWhatsAppClick}
            className="w-full bg-secondary hover:bg-orange-400 text-primary font-black py-4 rounded-[24px] flex items-center justify-center gap-3 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] cursor-pointer"
          >
            <FaWhatsapp size={20} /> Booking Private Trip
          </button>
        </div>
      </div>

      {/* Detail Open Trip Modal */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          selectedOpenTripForModal ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={() => setSelectedOpenTripForModal(null)}
      >
        {/* Modal Card */}
        <div
          className={`relative w-full max-w-2xl bg-white dark:bg-[#001012] rounded-[32px] overflow-hidden shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col h-[85vh] transition-all duration-500 ease-apple transform ${
            selectedOpenTripForModal ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedOpenTripForModal && (
            <>
            {/* Close Button */}
            <button
              onClick={() => setSelectedOpenTripForModal(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/20 text-white hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer text-sm"
            >
              ✕
            </button>

            {/* Header / Cover Image */}
            <div className="relative h-44 md:h-52 overflow-hidden flex-shrink-0">
              <Image
                src={selectedOpenTripForModal.image}
                alt={selectedOpenTripForModal.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                <span className="px-2 py-0.5 bg-secondary text-primary font-bold text-[9px] rounded-md uppercase tracking-wider w-fit mb-2">
                  {selectedOpenTripForModal.duration}
                </span>
                <h3 className="text-xl md:text-2xl font-black text-white uppercase">
                  {selectedOpenTripForModal.title}
                </h3>
                <p className="text-[10px] md:text-xs text-white/70 mt-1">
                  Keberangkatan: {selectedOpenTripForModal.departure} | Rp{" "}
                  {formatPrice(selectedOpenTripForModal.price)} / pax
                </p>
              </div>
            </div>

            {/* Tab Selector */}
            <div className="p-4 border-b border-gray-100 dark:border-white/10 flex-shrink-0">
              <div className="flex overflow-x-auto gap-1 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl scrollbar-hide">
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
                  const isActive = modalActiveTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setModalActiveTab(tab.id)}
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
            </div>

            {/* Tab Contents - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              {/* 1. Include Tab */}
              {modalActiveTab === "include" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedOpenTripForModal.include &&
                  selectedOpenTripForModal.include.length > 0 ? (
                    selectedOpenTripForModal.include.map((service, idx) => (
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
                      Belum ada data include untuk destinasi ini.
                    </p>
                  )}
                </div>
              )}

              {/* 2. Exclude Tab */}
              {modalActiveTab === "exclude" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedOpenTripForModal.exclude &&
                  selectedOpenTripForModal.exclude.length > 0 ? (
                    selectedOpenTripForModal.exclude.map((exc, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                      >
                        <FaTimesCircle className="text-gray-400 dark:text-white/30 text-base flex-shrink-0 mt-0.5" />
                        <span>{exc}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Belum ada data exclude untuk destinasi ini.
                    </p>
                  )}
                </div>
              )}

              {/* 3. Itinerary Tab */}
              {modalActiveTab === "itinerary" && (
                <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                  {selectedOpenTripForModal.itinerary &&
                  selectedOpenTripForModal.itinerary.length > 0 ? (
                    selectedOpenTripForModal.itinerary.map((itineraryItem, idx) => (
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
                    ))
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic pl-2 border-l-0">
                      Belum ada data itinerary untuk destinasi ini.
                    </p>
                  )}
                </div>
              )}

              {/* 4. Syarat & Ketentuan Tab */}
              {modalActiveTab === "terms" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedOpenTripForModal.terms &&
                  selectedOpenTripForModal.terms.length > 0 ? (
                    selectedOpenTripForModal.terms.map((term, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 text-xs text-primary/80 dark:text-white/85 font-medium"
                      >
                        <FaClipboardList className="text-secondary text-base flex-shrink-0 mt-0.5" />
                        <span>{term}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Belum ada data syarat & ketentuan untuk destinasi ini.
                    </p>
                  )}
                </div>
              )}

              {/* 5. FAQ Tab */}
              {modalActiveTab === "faq" && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  {selectedOpenTripForModal.faq &&
                  selectedOpenTripForModal.faq.length > 0 ? (
                    selectedOpenTripForModal.faq.map((faqItem, idx) => {
                      const isOpen = modalOpenFaqIndex === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                        >
                          <button
                            onClick={() =>
                              setModalOpenFaqIndex(isOpen ? null : idx)
                            }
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
                    })
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Belum ada data FAQ untuk destinasi ini.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Booking Actions */}
            <div className="p-6 border-t border-gray-100 dark:border-white/10 flex gap-3 flex-shrink-0">
              <button
                onClick={() => setSelectedOpenTripForModal(null)}
                className="flex-1 py-3.5 rounded-2xl border border-gray-200 dark:border-white/10 text-primary dark:text-white text-xs font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-all cursor-pointer"
              >
                Tutup
              </button>
              <button
                onClick={() =>
                  handleOpenTripWhatsAppClick(selectedOpenTripForModal)
                }
                className="flex-[2] py-3.5 rounded-2xl bg-secondary hover:bg-orange-400 text-primary text-xs font-black flex items-center justify-center gap-2 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] cursor-pointer"
              >
                <FaWhatsapp size={16} /> Hubungi via WhatsApp
              </button>
            </div>
          </>
        )}
      </div>
    </div>
    </div>
  );
};

export default TripDarat;
