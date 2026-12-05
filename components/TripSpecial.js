"use client";
import Image from "next/image";
import {
  FaAnchor,
  FaShip,
  FaStar,
  FaWhatsapp,
  FaTimes,
  FaBolt,
  FaChevronLeft,
  FaChevronRight,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaRoute,
  FaClipboardList,
  FaQuestionCircle,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import Papa from "papaparse";

const packetConfigs = {
  "jkt-bajo-4d3n": {
    title: "Open Trip Jakarta - Labuan Bajo 4D3N",
    image: "/hero-bg.jpeg",
    desc: "Sailing & flight package dari Jakarta",
  },
  "lombok-bajo-4d3n": {
    title: "Open Trip Lombok - Bajo 4D3N",
    image: "/waerebo.png",
    desc: "Lintas pulau eksotis Lombok ke Labuan Bajo",
  },
  "honeymoon-5d4n": {
    title: "Trip Honeymoon 5D4N",
    image: "/room.jpg",
    desc: "Momen romantis spesial berdua",
  },
  "scuba-1d": {
    title: "Open Trip Scuba Diving",
    image: "/hero-bg-.png",
    desc: "Eksplorasi bawah laut Labuan Bajo",
  },
};

const boatTypeConfigs = {
  Superior: {
    desc: "Nyaman harga terjangkau",
    icon: FaAnchor,
  },
  Deluxe: {
    desc: "Kelas menengah fasilitas lengkap",
    icon: FaShip,
  },
  Luxury: {
    desc: "Interior mewah pelayanan eksklusif",
    icon: FaStar,
  },
  Phinisi: {
    desc: "Kapal kayu tradisional, ada kamar",
    icon: FaAnchor,
  },
  Speedboat: {
    desc: "Cepat & seru, day trip",
    icon: FaBolt,
  },
  "Open Deck": {
    desc: "Santai & hemat, pemandangan 360°",
    icon: FaShip,
  },
};

const formatPacketName = (packet) => {
  if (!packet) return "";
  const parts = packet.split("-");
  return parts
    .map((part) => {
      if (/^\d+[dmsy].*$/i.test(part)) {
        return part.toUpperCase();
      }
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
};

const getPacketConfig = (packet) => {
  return (
    packetConfigs[packet] || {
      title: formatPacketName(packet),
      image: "/hero-bg.jpeg",
      desc: "Paket trip spesial Labuan Bajo",
    }
  );
};

const TripSpecial = () => {
  const [trips, setTrips] = useState([]);
  const [selectedPacket, setSelectedPacket] = useState("");
  const [selectedBoatTypeTab, setSelectedBoatTypeTab] = useState("");
  
  // Modals state
  const [selectedSpecialTrip, setSelectedSpecialTrip] = useState(null);
  const [selectedDaratTripForModal, setSelectedDaratTripForModal] = useState(null);
  
  const formatPrice = (price) => {
    if (!price) return "Rp -";
    if (price.toString().trim().startsWith("Rp")) {
      return price;
    }
    const clean = price.toString().replace(/[^0-9]/g, "");
    if (!clean) return price;
    return `Rp ${parseInt(clean).toLocaleString("id-ID")}`;
  };

  const [activeDaratModalTab, setActiveDaratModalTab] = useState("include");
  const [openFaqIdx, setOpenFaqIdx] = useState(null);
  
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_API_URL;

  useEffect(() => {
    const fetchAllTripData = async () => {
      setIsLoading(true);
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
          const boatsRaw = json.data.Boats?.rows || [];
          const roomsRaw = json.data.Rooms?.rows || [];

          // 1. Process Special Boat Trips
          let parsedSpecialTrips = [];
          if (tripsRaw.length > 0) {
            const specialTripsRaw = tripsRaw.filter(
              (t) => t.id && t.category && t.category.toLowerCase().trim() === "special"
            );

            parsedSpecialTrips = specialTripsRaw.map((trip) => {
              const boat = boatsRaw.find((b) => b.id === trip.boat_id);
              
              const specs = {};
              const specsSource = (boat && boat.specs) ? boat.specs : trip.specs;
              if (specsSource) {
                specsSource.split("|").forEach((part) => {
                  const parts = part.split(":");
                  if (parts.length >= 2) {
                    const key = parts[0].trim();
                    const val = parts.slice(1).join(":").trim();
                    if (key && val) {
                      specs[key] = val;
                    }
                  }
                });
              }

              const facilitiesSource = (boat && boat.facilities) ? boat.facilities : trip.includes;
              const facilities = facilitiesSource
                ? facilitiesSource.split(",").map((f) => f.trim()).filter(Boolean)
                : [];

              let rooms = [];
              if (boat && roomsRaw && roomsRaw.length > 0) {
                rooms = roomsRaw
                  .filter((r) => r.boat_id === boat.id)
                  .map((r) => {
                    const pricing = [];
                    if (r.price_open_1) {
                      pricing.push({
                        label: r.price_open_2 ? "Base Price" : "Harga Per Orang",
                        price: r.price_open_1,
                      });
                    }
                    if (r.price_open_2) {
                      pricing.push({
                        label: "Tambah Pax",
                        price: r.price_open_2,
                      });
                    }

                    let images = [];
                    if (r.image_cover) images.push(r.image_cover);
                    if (r.images_slide) {
                      r.images_slide.split(";").forEach((img) => {
                        const trimmed = img.trim();
                        if (trimmed && !images.includes(trimmed)) {
                          images.push(trimmed);
                        }
                      });
                    }

                    return {
                      name: r.room_name,
                      bed: r.bed_type || "",
                      features: r.features ? r.features.split(",").map((f) => f.trim()).filter(Boolean) : [],
                      pax: {
                        min: parseInt(r.min_pax) || 1,
                        max: parseInt(r.max_pax) || 1,
                      },
                      pricing,
                      images: images.length > 0 ? images : null,
                    };
                  });
              }

              return {
                id: trip.id,
                title: trip.title,
                boatType: (boat && boat.type) || "",
                packet: trip.packet || "",
                price: trip.price,
                image: trip.image_cover || (boat && boat.image_cover) || "/hero-bg.jpeg",
                description: trip.description,
                location: trip.location || "Labuan Bajo",
                departure: trip.departure || "Setiap Jumat",
                specs: Object.keys(specs).length > 0 ? specs : null,
                facilities: facilities.length > 0 ? facilities : null,
                rooms: rooms.length > 0 ? rooms : null,
                duration: trip.duration || "",
                source: "special",
              };
            });
          }

          // Limit special trips to Jakarta-Bajo and Lombok-Bajo packets
          const filteredSpecials = parsedSpecialTrips.filter(
            (t) => !t.packet || t.packet === "jkt-bajo-4d3n" || t.packet === "lombok-bajo-4d3n" || t.packet === "honeymoon-5d4n"
          );

          // 2. Process Open Land Trips (Scuba Diving / Honeymoon)
          let parsedDaratOpen = [];
          if (tripsRaw.length > 0) {
            const daratOpenRaw = tripsRaw.filter(
              (t) => t.id && t.category && (t.category.toLowerCase().trim() === "darat" || t.category.toLowerCase().trim() === "scuba diving") && t.trip_type && t.trip_type.toLowerCase().trim() === "open"
            );

            parsedDaratOpen = daratOpenRaw.map((item) => {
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

              let packet = item.packet || "";
              if (!packet) {
                if (item.category.toLowerCase().includes("scuba") || item.title.toLowerCase().includes("scuba")) {
                  packet = "scuba-1d";
                } else if (item.category.toLowerCase().includes("honeymoon") || item.title.toLowerCase().includes("honeymoon")) {
                  packet = "honeymoon-5d4n";
                }
              }

              return {
                id: item.id,
                title: item.title,
                duration: item.duration || "",
                price: item.price,
                image: item.image_cover || "/hero-bg.jpeg",
                description: item.description,
                packet,
                location: item.location || "Labuan Bajo",
                departure: item.departure || "Setiap Hari",
                includeList: include.length > 0 ? include : null,
                excludeList: exclude.length > 0 ? exclude : null,
                itineraryList: itinerary.length > 0 ? itinerary : null,
                termsList: terms.length > 0 ? terms : null,
                faqList: faq.length > 0 ? faq : null,
                source: "darat_open",
              };
            });
          }

          // Limit land open trips to scuba and honeymoon packets
          const filteredDarat = parsedDaratOpen.filter(
            (t) => t.packet === "scuba-1d" || t.packet === "honeymoon-5d4n"
          );

          setTrips([...filteredSpecials, ...filteredDarat]);
        }
      } catch (error) {
        console.error("Error fetching or parsing Special/Darat Open data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllTripData();
  }, [CMS_API_URL]);

  // Handle Lightbox Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxImages.length === 0) return;
      if (e.key === "Escape") {
        setLightboxImages([]);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev > 0 ? prev - 1 : lightboxImages.length - 1,
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev < lightboxImages.length - 1 ? prev + 1 : 0,
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImages]);

  const getBoatTabsForPacket = (packet) => {
    const tripsInPacket = trips.filter((t) => t.packet === packet);
    const uniqueBoatTypes = Array.from(
      new Set(tripsInPacket.map((t) => t.boatType)),
    ).filter(Boolean);

    return uniqueBoatTypes.map((bType) => {
      const config = boatTypeConfigs[bType] || {
        desc: "Kapal wisata Labuan Bajo",
        icon: FaShip,
      };

      return {
        name: bType,
        desc: config.desc,
        icon: config.icon,
        count: tripsInPacket.filter((t) => t.boatType === bType).length,
      };
    });
  };

  const handleSpecialTripRoomWhatsAppClick = (trip, room) => {
    const pricingStr =
      room.pricing && room.pricing.length > 0
        ? room.pricing.map((p) => `${p.label}: ${p.price}`).join(", ")
        : "";
    const packetTitle = getPacketConfig(trip.packet).title;
    const message = `Halo, saya tertarik untuk memesan Special Trip Labuan Bajo dengan detail berikut:

Kategori Paket: ${packetTitle}
Kapal: ${trip.title}
Pilihan Kamar: ${room.name}
Harga/Detail: ${pricingStr}
Durasi: ${trip.duration}

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleBookingDirect = (trip) => {
    const packetTitle = getPacketConfig(trip.packet).title;
    const message = `Halo, saya tertarik untuk memesan Special Trip Labuan Bajo dengan detail berikut:

Kategori Paket: ${packetTitle}
Kapal: ${trip.title}
Harga: ${formatPrice(trip.price)}/pax
Durasi: ${trip.duration}

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const handleOpenDaratTripWhatsAppClick = (trip) => {
    const packetTitle = getPacketConfig(trip.packet).title;
    const message = `Halo, saya tertarik untuk memesan Open Trip ${packetTitle} dengan detail berikut:

Paket: ${trip.title}
Durasi: ${trip.duration}
Harga: ${formatPrice(trip.price)} / Pax
Keberangkatan: ${trip.departure}

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const uniquePackets = Array.from(
    new Set(trips.map((t) => t.packet)),
  ).filter(Boolean);
  const activePacket = uniquePackets.includes(selectedPacket)
    ? selectedPacket
    : (uniquePackets[0] ?? "");

  const isDaratStyle = activePacket === "scuba-1d" || activePacket === "honeymoon-5d4n";

  const boatTypeTabs = activePacket ? getBoatTabsForPacket(activePacket) : [];
  const getActiveBoatTab = (tabs, selectedTab) => {
    return tabs.some((tab) => tab.name === selectedTab)
      ? selectedTab
      : (tabs[0]?.name ?? "");
  };
  const activeBoatTypeTab = getActiveBoatTab(boatTypeTabs, selectedBoatTypeTab);

  const selectPacket = (packet) => {
    const nextTabs = getBoatTabsForPacket(packet);
    setSelectedPacket(packet);
    setSelectedBoatTypeTab(getActiveBoatTab(nextTabs, activeBoatTypeTab));
  };

  const filteredTrips = trips.filter((t) => {
    if (t.packet !== activePacket) return false;
    if (isDaratStyle) return true; // Direct display
    return t.boatType === activeBoatTypeTab;
  });

  return (
    <>
      <div className="w-full">
        {/* Step 1: PILIH PAKET TRIP */}
        <div className="max-w-4xl mx-auto mb-8">
          <h3 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-4 uppercase tracking-widest">
            1. PILIH PAKET TRIP
          </h3>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {[...Array(4)].map((_, i) => (
                <div
                  key={`skeleton-pkt-${i}`}
                  className="relative rounded-[20px] overflow-hidden bg-slate-200 dark:bg-white/5 border border-gray-100/50 dark:border-white/10 h-28 sm:h-36 p-3.5 flex flex-col justify-end animate-pulse"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <div className="relative z-10 w-full space-y-2">
                    <div className="h-4 bg-slate-300 dark:bg-white/10 rounded w-5/6" />
                    <div className="h-3 bg-slate-300 dark:bg-white/10 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : uniquePackets.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
              {uniquePackets.map((pkt) => {
                const config = getPacketConfig(pkt);
                const isActive = activePacket === pkt;
                return (
                  <button
                    key={pkt}
                    onClick={() => selectPacket(pkt)}
                    className={`group relative rounded-[20px] overflow-hidden border transition-all duration-300 text-left h-28 sm:h-36 flex flex-col justify-end p-3.5 cursor-pointer ${
                      isActive
                        ? "border-secondary ring-2 ring-secondary shadow-lg scale-[1.02]"
                        : "border-gray-100 dark:border-white/10 hover:border-secondary/50"
                    }`}
                  >
                    <div className="absolute inset-0">
                      <Image
                        src={config.image}
                        alt={config.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="relative z-10">
                      <h4 className="text-[10px] sm:text-xs font-black text-white leading-tight mb-1 group-hover:text-secondary transition-colors line-clamp-2">
                        {config.title}
                      </h4>
                      <p className="text-[8px] sm:text-[9px] text-white/70 line-clamp-1 leading-tight">
                        {config.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-center py-6 text-primary/50 dark:text-white/50">
              Tidak ada data paket tersedia.
            </p>
          )}
        </div>

        {/* Step 2: PILIH TIPE KAPAL (Hidden for land open trips) */}
        {isLoading ? (
          <div className="max-w-4xl mx-auto mb-8">
            <h3 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-4 uppercase tracking-widest">
              2. PILIH TIPE KAPAL
            </h3>
            <div className="grid grid-cols-3 gap-2 md:gap-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={`skeleton-tab-${i}`}
                  className="p-3 md:p-5 rounded-[16px] md:rounded-[24px] bg-slate-200 dark:bg-white/5 border border-gray-100/50 dark:border-white/10 flex flex-col items-center justify-center animate-pulse gap-2 h-20 md:h-32"
                >
                  <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-slate-300 dark:bg-white/10" />
                  <div className="h-3.5 bg-slate-300 dark:bg-white/10 rounded w-1/2" />
                  <div className="h-2.5 bg-slate-300 dark:bg-white/10 rounded w-3/4 hidden md:block" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          !isDaratStyle && activePacket && boatTypeTabs.length > 0 && (
            <div className="max-w-4xl mx-auto mb-8">
              <h3 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-4 uppercase tracking-widest">
                2. PILIH TIPE KAPAL
              </h3>
              <div key={activePacket} className="flex overflow-x-auto md:grid md:grid-cols-3 gap-2 md:gap-4 pb-2 md:pb-0 scrollbar-hide snap-x animate-smoothReveal">
              {boatTypeTabs
                .filter((tab) => tab.count > 0)
                .map((tab) => (
                  <button
                    key={tab.name}
                    onClick={() => setSelectedBoatTypeTab(tab.name)}
                    className={`relative min-w-[180px] sm:min-w-[200px] md:min-w-0 p-3 md:p-5 rounded-[16px] md:rounded-[24px] flex flex-row md:flex-col items-center md:justify-center text-left md:text-center transition-all duration-300 border snap-start flex-shrink-0 ${
                      activeBoatTypeTab === tab.name
                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-[1.02] md:scale-[1.02]"
                        : "bg-white dark:bg-white/5 text-primary dark:text-white border-gray-100 dark:border-white/10 hover:border-secondary/50 hover:bg-gray-50 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="absolute top-2 right-2 md:top-4 md:right-4 w-4 h-4 md:w-6 md:h-6 bg-gray-100 dark:bg-white/10 text-primary dark:text-white rounded-full flex items-center justify-center text-[8px] md:text-[10px] font-bold">
                      {activeBoatTypeTab === tab.name ? (
                        <span className="bg-secondary text-primary w-full h-full rounded-full flex items-center justify-center">
                          {tab.count}
                        </span>
                      ) : (
                        tab.count
                      )}
                    </span>

                    <div className="flex-shrink-0 mr-2.5 md:mr-0 md:mb-3">
                      <tab.icon
                        className={`text-2xl md:text-[28px] ${
                          activeBoatTypeTab === tab.name
                            ? "text-secondary"
                            : "text-primary/60 dark:text-white/60"
                        }`}
                      />
                    </div>

                    <div className="flex-1 pr-4 md:pr-0">
                      <h4 className="text-xs md:text-lg font-black mb-0.5 md:mb-1">
                        {tab.name}
                      </h4>
                      <p
                        className={`text-[9px] md:text-xs leading-tight line-clamp-2 md:line-clamp-none ${
                          activeBoatTypeTab === tab.name
                            ? "text-white/80"
                            : "text-gray-500 dark:text-white/40"
                        }`}
                      >
                        {tab.desc}
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        ))}

        {/* Trips Grid */}
        <div key={`${activePacket}-${activeBoatTypeTab}`} className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5 max-w-5xl mx-auto">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div
                key={`skeleton-special-${i}`}
                className="bg-white dark:bg-white/5 rounded-[20px] overflow-hidden shadow-lg border border-gray-100/50 dark:border-white/10 p-3.5 md:p-5 animate-pulse flex flex-col h-[320px] md:h-[400px] justify-between"
              >
                <div>
                  <div className="w-full h-28 md:h-48 bg-slate-200 dark:bg-white/10 rounded-xl mb-4" />
                  <div className="h-5 bg-slate-200 dark:bg-white/10 rounded w-3/4 mb-3" />
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-200 dark:bg-white/10 rounded w-full" />
                    <div className="h-3 bg-slate-200 dark:bg-white/10 rounded w-5/6" />
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between mt-auto">
                  <div className="space-y-1">
                    <div className="h-2.5 bg-slate-200 dark:bg-white/10 rounded w-10" />
                    <div className="h-5 bg-slate-200 dark:bg-white/10 rounded w-20" />
                  </div>
                  <div className="h-8 w-8 md:w-10 md:h-10 rounded-full bg-slate-200 dark:bg-white/10" />
                </div>
              </div>
            ))
          ) : filteredTrips.length > 0 ? (
            filteredTrips.map((trip, idx) => {
              const isDaratItem = trip.source === "darat_open";
              if (isDaratItem) {
                // RENDER: Trip Darat open trip card style
                return (
                  <div
                    key={trip.id}
                    className="group bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[20px] overflow-hidden shadow-lg shadow-primary/5 border border-primary/5 dark:border-white/10 hover:border-secondary/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl flex flex-col h-full justify-between animate-smoothReveal"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div>
                      <div className="relative h-28 sm:h-44 overflow-hidden">
                        <Image
                          src={trip.image || "/hero-bg.jpeg"}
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
                      <div className="p-3 md:p-4">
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
                    </div>
                    <div className="p-3 md:p-4 pt-0">
                      <div className="flex items-center justify-between pt-2 md:pt-3 border-t border-primary/5 dark:border-white/5 gap-2 md:gap-0 mt-auto">
                        <p className="text-[12px] md:text-[14px] font-extrabold text-primary dark:text-secondary whitespace-nowrap">
                          {formatPrice(trip.price)}
                          <span className="text-[8px] md:text-[9px] font-medium text-gray-400 ml-1">
                            /pax
                          </span>
                        </p>
                        <div className="flex gap-1.5 md:gap-2">
                          <button
                            onClick={() => {
                              setSelectedDaratTripForModal(trip);
                              setActiveDaratModalTab("include");
                              setOpenFaqIdx(null);
                            }}
                            className="flex items-center justify-center px-2 md:px-2.5 py-1.5 bg-gray-100 dark:bg-white/10 text-primary dark:text-white text-[9px] md:text-[10px] font-bold rounded-lg hover:bg-primary hover:text-white transition-all duration-300 shadow-sm cursor-pointer border border-primary/5 dark:border-white/5"
                          >
                            Detail
                          </button>
                          <button
                            onClick={() => handleOpenDaratTripWhatsAppClick(trip)}
                            className="flex items-center justify-center gap-1 px-2 md:px-3 py-1.5 bg-primary dark:bg-white/20 text-white text-[9px] md:text-[10px] font-bold rounded-lg hover:bg-secondary hover:text-primary transition-all duration-300 shadow-sm cursor-pointer"
                          >
                            <FaWhatsapp size={12} /> Pesan
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              } else {
                // RENDER: Trip Special boat card style
                return (
                  <div
                    key={trip.id}
                    onClick={() => setSelectedSpecialTrip(trip)}
                    className="group bg-white dark:bg-white/5 rounded-[20px] overflow-hidden border border-gray-100 dark:border-white/10 hover:border-secondary/50 transition-all cursor-pointer shadow-lg hover:shadow-xl flex flex-col justify-between h-full animate-smoothReveal"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div>
                      <div className="relative w-full h-22 sm:h-52 overflow-hidden">
                        <Image
                          src={trip.image || "/hero-bg.jpeg"}
                          alt={trip.title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <span className="absolute top-2 left-2 md:top-3 md:left-3 px-2 py-1 bg-secondary text-primary font-bold text-[8px] md:text-[9px] rounded-full shadow-lg z-10">
                          {trip.duration}
                        </span>
                      </div>
                      <div className="p-3 md:p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-sm md:text-lg font-black text-primary dark:text-white mb-1 md:mb-2 group-hover:text-secondary transition-colors line-clamp-1">
                            {trip.title}
                          </h3>
                          <p className="text-[10px] md:text-xs text-gray-500 dark:text-white/60 line-clamp-2 mb-3 md:mb-4">
                            {trip.description}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 md:p-5 pt-0">
                      <div className="flex items-end justify-between border-t border-gray-100 dark:border-white/10 pt-3 md:pt-4">
                        <div>
                          <p className="text-[8px] md:text-[10px] text-gray-400 dark:text-white/40 font-bold uppercase mb-0.5 md:mb-1">
                            Mulai dari
                          </p>
                          <p className="text-xs md:text-lg font-black text-primary dark:text-white">
                            <span>
                              {formatPrice(trip.price)}
                            </span>
                          </p>
                        </div>
                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-primary/5 dark:bg-white/10 flex items-center justify-center group-hover:bg-secondary group-hover:text-primary transition-colors">
                          <FaBolt
                            size={10}
                            className="opacity-50 group-hover:opacity-100 md:w-3 md:h-3"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }
            })
          ) : (
            <div className="col-span-full py-12 text-center text-gray-500 dark:text-white/40 text-sm font-bold">
              Tidak ada data trip untuk kategori ini di Sheet.
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: Detail Special Boat Trip */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          selectedSpecialTrip ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        style={{ zIndex: 9999 }}
        onClick={() => setSelectedSpecialTrip(null)}
      >
        <div
          className={`bg-white dark:bg-dark border border-white/10 rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl relative transition-all duration-500 ease-apple transform ${
            selectedSpecialTrip ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedSpecialTrip && (
            <>
              <button
                onClick={() => setSelectedSpecialTrip(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-black/50 hover:bg-black text-white rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <FaTimes size={14} />
              </button>
            <div className="relative h-48 md:h-64 w-full">
              <Image
                src={selectedSpecialTrip.image || "/hero-bg.jpeg"}
                alt={selectedSpecialTrip.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="px-3 py-1 bg-secondary text-primary font-bold text-[10px] rounded-full mb-3 inline-block">
                  {selectedSpecialTrip.duration}
                </span>
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  {selectedSpecialTrip.title}
                </h3>
              </div>
            </div>

            <div className="p-6 max-h-[65vh] overflow-y-auto space-y-8">
              <p className="text-sm text-gray-600 dark:text-white/60 leading-relaxed">
                {selectedSpecialTrip.description}
              </p>

              {/* Rooms list */}
              {selectedSpecialTrip.rooms && selectedSpecialTrip.rooms.length > 0 ? (
                <div>
                  <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <FaShip className="text-secondary" /> Pilihan Kamar (Harga / Pax)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedSpecialTrip.rooms.map((room, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10 hover:border-secondary/30 transition-all group"
                      >
                        <h5 className="font-bold text-primary dark:text-white text-lg mb-1">
                          {room.name}
                        </h5>
                        {room.images && room.images.length > 0 && (
                          <div className="relative w-full mb-3 mt-2 group/slider">
                            <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-2 rounded-xl h-36">
                              {room.images.map((imgUrl, imgIdx) => (
                                <div
                                  key={imgIdx}
                                  onClick={() => {
                                    setLightboxImages(room.images);
                                    setLightboxIndex(imgIdx);
                                  }}
                                  className="snap-start flex-shrink-0 w-[90%] h-full relative border border-gray-100 dark:border-white/5 rounded-xl overflow-hidden shadow-sm cursor-pointer group/slide"
                                >
                                  <Image
                                    src={imgUrl}
                                    alt={`${room.name} ${imgIdx + 1}`}
                                    fill
                                    className="object-cover rounded-xl transition-transform duration-500 group-hover/slide:scale-105"
                                  />
                                  <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/60 backdrop-blur-sm text-[8px] md:text-[9px] text-white font-bold rounded-md z-10">
                                    {imgIdx + 1} / {room.images.length}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="text-xs text-gray-500 dark:text-white/60 mb-3">
                          {room.bed}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {room.features.map((feat, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-white dark:bg-white/10 text-[10px] font-bold text-primary/70 dark:text-white/70 rounded-md border border-gray-100 dark:border-white/5"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 dark:text-white/40 mb-4 bg-white dark:bg-white/5 p-2 rounded-lg">
                          <span>Maks {room.pax.max} pax</span>
                          <span>•</span>
                          <span>Min {room.pax.min} Pax</span>
                        </div>
                        <div className="space-y-2 mb-5">
                          {room.pricing.map((p, i) => (
                            <div
                              key={i}
                              className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-white/5 last:border-0 last:pb-0"
                            >
                              <span className="text-xs text-gray-500 dark:text-white/60">
                                {p.label}
                              </span>
                              <span className="text-sm font-black text-secondary">
                                {formatPrice(p.price)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            handleSpecialTripRoomWhatsAppClick(
                              selectedSpecialTrip,
                              room,
                            )
                          }
                          className="w-full bg-primary dark:bg-white/10 text-white font-bold py-3 text-xs rounded-xl hover:bg-secondary hover:text-primary transition-all cursor-pointer border border-primary/10 dark:border-white/5"
                        >
                          Pesan Kamar Ini
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center bg-gray-50 dark:bg-white/5 rounded-3xl border border-gray-100 dark:border-white/10">
                  <FaShip className="text-secondary text-3xl mb-4" />
                  <h3 className="text-lg font-black text-primary dark:text-white mb-2">
                    Pesan Trip Sekarang
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-white/60 max-w-sm mx-auto mb-6 px-4">
                    Silakan hubungi kami untuk memesan paket trip ini.
                  </p>
                  <button
                    onClick={() => handleBookingDirect(selectedSpecialTrip)}
                    className="px-8 bg-secondary hover:bg-orange-400 text-primary font-black py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02] cursor-pointer"
                  >
                    <FaWhatsapp size={16} /> Hubungi Kami via WhatsApp
                  </button>
                </div>
              )}

              {/* Specs */}
              {selectedSpecialTrip.specs && (
                <div>
                  <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <FaAnchor className="text-secondary" /> Spesifikasi Kapal
                  </h4>
                  <div className="bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden">
                    {Object.entries(selectedSpecialTrip.specs).map(
                      ([key, value], idx) => (
                        <div
                          key={key}
                          className={`flex px-4 py-3 text-xs md:text-sm ${
                            idx % 2 === 0 ? "bg-white dark:bg-white/5" : ""
                          }`}
                        >
                          <span className="w-1/3 font-bold text-gray-500 dark:text-white/60">
                            {key}
                          </span>
                          <span className="w-2/3 font-medium text-primary dark:text-white">
                            {value}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}

              {/* Facilities */}
              {selectedSpecialTrip.facilities && (
                <div>
                  <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <FaStar className="text-secondary" /> Fasilitas
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedSpecialTrip.facilities.map((fac, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className="mt-0.5 text-green-500">
                          <FaBolt size={10} />
                        </div>
                        <span className="text-xs text-gray-600 dark:text-white/80">
                          {fac}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </>
      )}
    </div>
  </div>

      {/* MODAL 2: Detail Darat-Style Open Trip (Scuba / Honeymoon) */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          selectedDaratTripForModal ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        style={{ zIndex: 9999 }}
        onClick={() => setSelectedDaratTripForModal(null)}
      >
        <div
          className={`relative w-full max-w-2xl bg-white dark:bg-[#001012] rounded-[32px] overflow-hidden shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col h-[85vh] transition-all duration-500 ease-apple transform ${
            selectedDaratTripForModal ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedDaratTripForModal && (
            <>
              <button
                onClick={() => setSelectedDaratTripForModal(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/20 text-white hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer text-sm"
              >
                ✕
              </button>

            {/* Modal cover image */}
            <div className="relative h-44 md:h-52 overflow-hidden flex-shrink-0">
              <Image
                src={selectedDaratTripForModal.image || "/hero-bg.jpeg"}
                alt={selectedDaratTripForModal.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                <span className="px-2 py-0.5 bg-secondary text-primary font-bold text-[9px] rounded-md uppercase tracking-wider w-fit mb-2">
                  {selectedDaratTripForModal.duration}
                </span>
                <h3 className="text-xl md:text-2xl font-black text-white uppercase">
                  {selectedDaratTripForModal.title}
                </h3>
                 <p className="text-[10px] md:text-[15px] text-white/75 mt-1 font-bold">
                   Keberangkatan: {selectedDaratTripForModal.departure} | {formatPrice(selectedDaratTripForModal.price)} / pax
                 </p>
              </div>
            </div>

            {/* Modal navigation tabs */}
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
                  const isActive = activeDaratModalTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveDaratModalTab(tab.id)}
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

            {/* Tab scrollable area */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              {/* Tab: Include */}
              {activeDaratModalTab === "include" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedDaratTripForModal.includeList &&
                  selectedDaratTripForModal.includeList.length > 0 ? (
                    selectedDaratTripForModal.includeList.map((service, idx) => (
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
                      Detail fasilitas include tidak tersedia.
                    </p>
                  )}
                </div>
              )}

              {/* Tab: Exclude */}
              {activeDaratModalTab === "exclude" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedDaratTripForModal.excludeList &&
                  selectedDaratTripForModal.excludeList.length > 0 ? (
                    selectedDaratTripForModal.excludeList.map((exc, idx) => (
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
                      Detail fasilitas exclude tidak tersedia.
                    </p>
                  )}
                </div>
              )}

              {/* Tab: Itinerary */}
              {activeDaratModalTab === "itinerary" && (
                <div className="flex flex-col gap-5 pl-2 relative border-l-2 border-primary/10 dark:border-white/10 ml-3.5 my-2 animate-fadeIn">
                  {selectedDaratTripForModal.itineraryList &&
                  selectedDaratTripForModal.itineraryList.length > 0 ? (
                    selectedDaratTripForModal.itineraryList.map((itineraryItem, idx) => (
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
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Detail itinerary tidak tersedia.
                    </p>
                  )}
                </div>
              )}

              {/* Tab: Syarat & Ketentuan */}
              {activeDaratModalTab === "terms" && (
                <div className="flex flex-col gap-3.5 animate-fadeIn">
                  {selectedDaratTripForModal.termsList &&
                  selectedDaratTripForModal.termsList.length > 0 ? (
                    selectedDaratTripForModal.termsList.map((term, idx) => (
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
                      Syarat dan ketentuan tidak tersedia.
                    </p>
                  )}
                </div>
              )}

              {/* Tab: FAQ */}
              {activeDaratModalTab === "faq" && (
                <div className="flex flex-col gap-3 animate-fadeIn">
                  {selectedDaratTripForModal.faqList &&
                  selectedDaratTripForModal.faqList.length > 0 ? (
                    selectedDaratTripForModal.faqList.map((faqItem, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300"
                        >
                          <button
                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                            className="w-full flex items-center justify-between p-3.5 text-left font-bold text-[11px] md:text-xs text-primary dark:text-white bg-gray-50/50 dark:bg-white/5 hover:bg-gray-100/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <span className="pr-4">{faqItem.q}</span>
                            {isOpen ? (
                              <FaChevronUp className="text-secondary shrink-0" size={10} />
                            ) : (
                              <FaChevronDown className="text-primary/40 dark:text-white/40 shrink-0" size={10} />
                            )}
                          </button>
                          {isOpen && (
                            <div className="p-3.5 bg-white dark:bg-transparent text-[11px] md:text-xs text-primary/70 dark:text-white/70 leading-relaxed border-t border-gray-100 dark:border-white/10 animate-fadeIn">
                              {faqItem.a}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-primary/40 dark:text-white/40 italic">
                      Detail FAQ tidak tersedia.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Modal booking footer */}
            <div className="p-6 border-t border-gray-100 dark:border-white/10 flex gap-3 flex-shrink-0 bg-gray-50/30 dark:bg-[#000e10]">
              <button
                onClick={() => setSelectedDaratTripForModal(null)}
                className="flex-1 py-3.5 rounded-2xl border border-gray-200 dark:border-white/10 text-primary dark:text-white text-xs font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-all cursor-pointer"
              >
                Kembali
              </button>
              <button
                onClick={() => handleOpenDaratTripWhatsAppClick(selectedDaratTripForModal)}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-secondary hover:bg-orange-400 text-primary text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                <FaWhatsapp size={14} /> Pesan Sekarang
              </button>
            </div>
          </>
        )}
      </div>
    </div>

      {/* Fullscreen Lightbox Modal */}
      <div
        className={`fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md transition-all duration-500 ease-apple ${
          lightboxImages.length > 0 ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={() => setLightboxImages([])}
      >
        <div
          className={`relative max-w-5xl max-h-[80vh] w-full h-full flex flex-col items-center justify-center transition-all duration-500 ease-apple transform ${
            lightboxImages.length > 0 ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {lightboxImages.length > 0 && (
            <>
              <button
                onClick={() => setLightboxImages([])}
                className="absolute top-6 right-6 z-[10001] w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer border border-white/20"
              >
                <FaTimes size={18} />
              </button>

              {lightboxImages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) =>
                      prev > 0 ? prev - 1 : lightboxImages.length - 1,
                    );
                  }}
                  className="absolute left-4 md:left-8 z-[10001] w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer border border-white/15"
                >
                  <FaChevronLeft size={20} />
                </button>
              )}

              {lightboxImages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) =>
                      prev < lightboxImages.length - 1 ? prev + 1 : 0,
                    );
                  }}
                  className="absolute right-4 md:right-8 z-[10001] w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer border border-white/15"
                >
                  <FaChevronRight size={20} />
                </button>
              )}
            <div className="relative w-full h-[70vh] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={lightboxImages[lightboxIndex]}
                alt="Room Zoomed Detail"
                fill
                className="object-contain"
              />
            </div>

            <p className="text-white/60 text-xs mt-4 font-bold tracking-widest">
              GAMBAR {lightboxIndex + 1} DARI {lightboxImages.length}
            </p>
          </>
        )}
        </div>
      </div>
    </>
  );
};

export default TripSpecial;
