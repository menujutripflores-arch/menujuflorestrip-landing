"use client";
import Image from "next/image";
import {
  FaAnchor,
  FaShip,
  FaStar,
  FaWhatsapp,
  FaTimes,
  FaBolt,
  FaGlobe,
  FaChevronLeft,
  FaChevronRight,
  FaRoute,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import Papa from "papaparse";

const TripSailing = () => {
  const [selectedSailingTab, setSelectedSailingTab] = useState("Phinisi");
  const [selectedSailingTrip, setSelectedSailingTrip] = useState(null);
  const [activeModalTab, setActiveModalTab] = useState("Open Trip");
  const [activePrivateDuration, setActivePrivateDuration] = useState("2D1N");
  const [sailingTrips, setSailingTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSailingDuration, setSelectedSailingDuration] = useState("3D2N");
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const getSailingTabsForDuration = (duration) => {
    const normDur = (duration || "").toUpperCase().trim();
    if (normDur === "2D1N") {
      return [
        {
          name: "Superior",
          desc: "Nyaman harga terjangkau",
          icon: FaAnchor,
          count: sailingTrips.filter(
            (t) => t.boatType === "Superior" && t.duration === duration,
          ).length,
        },
        {
          name: "Deluxe",
          desc: "Kelas menengah fasilitas lengkap",
          icon: FaShip,
          count: sailingTrips.filter(
            (t) => t.boatType === "Deluxe" && t.duration === duration,
          ).length,
        },
      ];
    } else if (normDur === "3D2N") {
      return [
        {
          name: "Superior",
          desc: "Nyaman harga terjangkau",
          icon: FaAnchor,
          count: sailingTrips.filter(
            (t) => t.boatType === "Superior" && t.duration === duration,
          ).length,
        },
        {
          name: "Deluxe",
          desc: "Kelas menengah fasilitas lengkap",
          icon: FaShip,
          count: sailingTrips.filter(
            (t) => t.boatType === "Deluxe" && t.duration === duration,
          ).length,
        },

        {
          name: "Luxury",
          desc: "Interior mewah pelayanan eksklusif",
          icon: FaStar,
          count: sailingTrips.filter(
            (t) => t.boatType === "Luxury" && t.duration === duration,
          ).length,
        },
      ];
    } else {
      return [
        {
          name: "Phinisi",
          desc: "Kapal kayu tradisional, ada kamar",
          icon: FaAnchor,
          count: sailingTrips.filter(
            (t) => t.boatType === "Phinisi" && t.duration === duration,
          ).length,
        },
        {
          name: "Speedboat",
          desc: "Cepat & seru, day trip",
          icon: FaBolt,
          count: sailingTrips.filter(
            (t) => t.boatType === "Speedboat" && t.duration === duration,
          ).length,
        },
        {
          name: "Open Deck",
          desc: "Santai & hemat, pemandangan 360°",
          icon: FaShip,
          count: sailingTrips.filter(
            (t) => t.boatType === "Open Deck" && t.duration === duration,
          ).length,
        },
      ];
    }
  };

  const formatIDR = (price) => {
    if (!price) return "Rp 0";
    if (price.toString().trim().startsWith("Rp")) {
      return price;
    }
    const num = parseInt(price.toString().replace(/[^0-9]/g, "")) || 0;
    return `Rp ${num.toLocaleString("id-ID")}`;
  };

  const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_API_URL;

  const openSailingTrip = (trip) => {
    const durations = Object.keys(trip.privatePricing ?? {});
    if (durations.length > 0 && !durations.includes(activePrivateDuration)) {
      setActivePrivateDuration(durations[0]);
    }
    setSelectedSailingTrip(trip);
  };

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

  const handleOpenTripRoomWhatsAppClick = (trip, room) => {
    const pricingStr = room.pricing && room.pricing.length > 0
      ? room.pricing.map(p => `${p.label}: ${p.price}`).join(", ")
      : "";
    const message = `Halo, saya tertarik untuk memesan Open Trip Sailing Labuan Bajo dengan detail berikut:

Kapal: ${trip.title}
Pilihan Kamar: ${room.name}
Harga/Detail: ${pricingStr}
Durasi: ${trip.duration}

Mohon informasi ketersediaan slot dan langkah selanjutnya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  const handlePrivateCharterWhatsAppClick = (trip, duration) => {
    const message = `Halo, saya tertarik untuk menyewa (Private Charter) Kapal Phinisi dengan detail berikut:

Kapal: ${trip.title}
Durasi: ${duration}

Mohon informasi ketersediaan kapal, harga terbaru, dan langkah selanjutnya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285857759404?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  useEffect(() => {
    const fetchSailingData = async () => {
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
          const privatePricingRaw = json.data.Private_Pricing?.rows || [];

          if (tripsRaw.length > 0) {
            const sailingTripsFiltered = tripsRaw.filter(
              (item) => item.id && item.title && item.category && item.category.toLowerCase().trim() === "sailing"
            );

            if (sailingTripsFiltered.length > 0) {
              const mappedTrips = sailingTripsFiltered.map((trip) => {
                const boat = boatsRaw.find((b) => b.id === trip.boat_id);
                
                // Parse specs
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

                // Parse facilities
                const facilitiesSource = (boat && boat.facilities) ? boat.facilities : trip.includes;
                const facilities = facilitiesSource
                  ? facilitiesSource
                      .split(",")
                      .map((f) => f.trim())
                      .filter(Boolean)
                  : [];

                // Get rooms for this boat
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

                      // Collect room images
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
                        features: r.features
                          ? r.features
                              .split(",")
                              .map((f) => f.trim())
                              .filter(Boolean)
                          : [],
                        pax: {
                          min: parseInt(r.min_pax) || 1,
                          max: parseInt(r.max_pax) || 1,
                        },
                        pricing,
                        images: images.length > 0 ? images : null,
                      };
                    });
                }

                // Get private pricing for this trip
                const privatePricing = {};
                if (privatePricingRaw && privatePricingRaw.length > 0) {
                  privatePricingRaw
                    .filter((p) => p.trip_id === trip.id)
                    .forEach((p) => {
                      const dur = p.duration || "Fullday";
                      if (!privatePricing[dur]) {
                        privatePricing[dur] = [];
                      }
                      privatePricing[dur].push({
                        pax: p.pax_range,
                        price: p.price,
                      });
                    });
                }

                // Parse itinerary
                const itinerarySource = (boat && boat.itinerary) ? boat.itinerary : trip.itinerary;
                const itinerary = itinerarySource
                  ? itinerarySource.split(/;|\n/).map((x) => {
                      const firstColon = x.indexOf(":");
                      if (firstColon !== -1) {
                        return {
                          day: x.substring(0, firstColon).trim(),
                          desc: x.substring(firstColon + 1).trim(),
                        };
                      }
                      return { day: "", desc: x.trim() };
                    }).filter(x => x.day || x.desc)
                  : [];

                return {
                  id: trip.id,
                  title: trip.title,
                  boatType: (() => {
                    if (trip.boat_class) return trip.boat_class;
                    let bType = (boat && boat.type) ? boat.type : "";
                    const normDur = (trip.duration || "").toUpperCase().trim();
                    if (normDur === "2D1N" || normDur === "3D2N") {
                      if (bType.toLowerCase().trim() === "phinisi") {
                        return "Deluxe";
                      }
                    }
                    return bType;
                  })(),
                  duration: trip.duration,
                  price: trip.price,
                  image: trip.image_cover || (boat && boat.image_cover) || "/hero-bg.jpeg",
                  description: trip.description,
                  location: trip.location,
                  departure: trip.departure,
                  specs: Object.keys(specs).length > 0 ? specs : null,
                  facilities: facilities.length > 0 ? facilities : null,
                  rooms: rooms.length > 0 ? rooms : null,
                  itinerary: itinerary.length > 0 ? itinerary : null,
                  privatePricing:
                    Object.keys(privatePricing).length > 0
                      ? privatePricing
                      : null,
                };
              });

              setSailingTrips(mappedTrips);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching or parsing Sailing Trip data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSailingData();
  }, [CMS_API_URL]);

  const uniqueDurations = Array.from(
    new Set(sailingTrips.map((t) => t.duration)),
  )
    .filter(Boolean)
    .sort((a, b) => {
      const order = { "1 Day": 1, "2D1N": 2, "3D2N": 3, "4D3N": 4 };
      return (order[a] || 99) - (order[b] || 99);
    });

  const activeDurationSailing = uniqueDurations.includes(selectedSailingDuration)
    ? selectedSailingDuration
    : (uniqueDurations[0] ?? selectedSailingDuration);
  const sailingTabs = getSailingTabsForDuration(activeDurationSailing);

  const getActiveSailingTab = (tabs, selectedTab) => {
    const availableTabs = tabs.filter((tab) => tab.count > 0);
    return availableTabs.some((tab) => tab.name === selectedTab)
      ? selectedTab
      : (availableTabs[0]?.name ?? selectedTab);
  };
  const activeSailingTab = getActiveSailingTab(sailingTabs, selectedSailingTab);

  const selectSailingDuration = (duration) => {
    const nextTabs = getSailingTabsForDuration(duration);
    setSelectedSailingDuration(duration);
    setSelectedSailingTab(getActiveSailingTab(nextTabs, activeSailingTab));
  };

  return (
    <>
      <div>
        {/* Step 1: PILIH DURASI TRIP */}
        <div className="max-w-4xl mx-auto mb-8">
          <h3 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-4 uppercase tracking-widest">
            1. PILIH DURASI TRIP
          </h3>
          <div className="flex flex-wrap gap-2 pb-2">
            {uniqueDurations.map((dur) => (
              <button
                key={dur}
                onClick={() => selectSailingDuration(dur)}
                className={`px-6 py-2.5 rounded-full text-xs font-black transition-all cursor-pointer ${
                  activeDurationSailing === dur
                    ? "bg-secondary text-primary border border-secondary shadow-lg shadow-secondary/20 scale-[1.02]"
                    : "bg-white dark:bg-white/5 text-primary dark:text-white border border-gray-100 dark:border-white/10 hover:border-secondary/50"
                }`}
              >
                {dur === "1 Day"
                  ? "1 Day"
                  : dur === "2D1N"
                    ? "2D1N"
                    : dur === "3D2N"
                      ? "3D2N"
                      : dur}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: PILIH TIPE KAPAL */}
        <div className="max-w-4xl mx-auto mb-8">
          <h3 className="text-[11px] md:text-sm font-bold text-primary dark:text-white mb-4 uppercase tracking-widest">
            2. PILIH TIPE KAPAL
          </h3>
          <div key={activeDurationSailing} className="flex overflow-x-auto md:grid md:grid-cols-3 gap-2 md:gap-4 pb-2 md:pb-0 scrollbar-hide snap-x animate-smoothReveal">
            {sailingTabs
              .filter((tab) => tab.count > 0)
              .map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setSelectedSailingTab(tab.name)}
                  className={`relative min-w-[180px] sm:min-w-[200px] md:min-w-0 p-3 md:p-5 rounded-[16px] md:rounded-[24px] flex flex-row md:flex-col items-center md:justify-center text-left md:text-center transition-all duration-300 border snap-start flex-shrink-0 ${
                    activeSailingTab === tab.name
                      ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-[1.02] md:scale-[1.02]"
                      : "bg-white dark:bg-white/5 text-primary dark:text-white border-gray-100 dark:border-white/10 hover:border-secondary/50 hover:bg-gray-50 dark:hover:bg-white/10"
                  }`}
                >
                  <span className="absolute top-2 right-2 md:top-4 md:right-4 w-4 h-4 md:w-6 md:h-6 bg-gray-100 dark:bg-white/10 text-primary dark:text-white rounded-full flex items-center justify-center text-[8px] md:text-[10px] font-bold">
                    {activeSailingTab === tab.name ? (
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
                        activeSailingTab === tab.name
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
                        activeSailingTab === tab.name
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

        <div key={`${activeDurationSailing}-${activeSailingTab}`} className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5 max-w-5xl mx-auto">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div
                key={`skeleton-sailing-${i}`}
                className="bg-white dark:bg-white/5 rounded-[20px] overflow-hidden shadow-lg border border-gray-100 dark:border-white/10 p-3 md:p-4 animate-pulse flex flex-col h-full"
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
          ) : sailingTrips.filter(
              (t) =>
                t.boatType === activeSailingTab &&
                t.duration === activeDurationSailing,
            ).length > 0 ? (
            sailingTrips
              .filter(
                (t) =>
                  t.boatType === activeSailingTab &&
                  t.duration === activeDurationSailing,
              )
              .map((trip, idx) => (
                <div
                  key={trip.id}
                  onClick={() => openSailingTrip(trip)}
                  className="group bg-white dark:bg-white/5 rounded-[20px] overflow-hidden border border-gray-100 dark:border-white/10 hover:border-secondary/50 transition-all cursor-pointer shadow-lg hover:shadow-xl flex flex-col animate-smoothReveal"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="relative w-full h-22 sm:h-52 overflow-hidden">
                    <Image
                      src={trip.image}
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
                    <div className="flex items-end justify-between border-t border-gray-100 dark:border-white/10 pt-3 md:pt-4">
                      <div>
                        <p className="text-[8px] md:text-[10px] text-gray-400 dark:text-white/40 font-bold uppercase mb-0.5 md:mb-1">
                          Mulai dari
                        </p>
                        <p className="text-xs md:text-lg font-black text-primary dark:text-white flex flex-col sm:flex-row sm:items-center sm:gap-1">
                          <span>
                            {formatIDR(trip.price)}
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
              ))
          ) : (
            <div className="col-span-full py-12 text-center text-gray-500 dark:text-white/40 text-sm">
              Tidak ada data trip untuk kategori ini di Sheet.
            </div>
          )}
        </div>
      </div>

      {/* Modal for Sailing Trip */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          selectedSailingTrip ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        style={{ zIndex: 9999 }}
        onClick={() => setSelectedSailingTrip(null)}
      >
        <div
          className={`bg-white dark:bg-dark border border-white/10 rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl relative transition-all duration-500 ease-apple transform ${
            selectedSailingTrip ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedSailingTrip && (
            <>
              <button
                onClick={() => setSelectedSailingTrip(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-black/50 hover:bg-black text-white rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <FaTimes size={14} />
              </button>
            <div className="relative h-48 md:h-64 w-full">
              <Image
                src={selectedSailingTrip.image}
                alt={selectedSailingTrip.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="px-3 py-1 bg-secondary text-primary font-bold text-[10px] rounded-full mb-3 inline-block">
                  {selectedSailingTrip.duration}
                </span>
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  {selectedSailingTrip.title}
                </h3>
              </div>
            </div>
            <div className="p-0">
              <div className="flex bg-[#edf3f3] dark:bg-white/5 p-1 rounded-full border border-gray-100 dark:border-white/10 max-w-[90%] sm:max-w-md mx-auto my-5 sticky top-0 z-20">
                <button
                  onClick={() => setActiveModalTab("Open Trip")}
                  className={`flex-1 py-2 px-4 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                    activeModalTab === "Open Trip"
                      ? "bg-primary text-white shadow-md"
                      : "text-gray-500 hover:text-primary dark:hover:text-white"
                  }`}
                >
                  <FaGlobe size={14} />
                  <span>Open Trip</span>
                </button>
                <button
                  onClick={() => setActiveModalTab("Private Trip")}
                  className={`flex-1 py-2 px-4 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                    activeModalTab === "Private Trip"
                      ? "bg-primary text-white shadow-md"
                      : "text-gray-500 hover:text-primary dark:hover:text-white"
                  }`}
                >
                  <FaStar
                    size={14}
                    className={
                      activeModalTab === "Private Trip" ? "text-yellow-400" : ""
                    }
                  />
                  <span>Private Trip</span>
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto">
                {activeModalTab === "Open Trip" && (
                  <div className="space-y-8 animate-in fade-in duration-300">
                    <p className="text-sm text-gray-600 dark:text-white/60 leading-relaxed">
                      {selectedSailingTrip.description}
                    </p>

                    {selectedSailingTrip.rooms && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaShip className="text-secondary" /> Pilihan Kamar
                          (Harga / Pax)
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedSailingTrip.rooms.map((room, idx) => (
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
                                      {formatIDR(p.price)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <button
                                onClick={() => handleOpenTripRoomWhatsAppClick(selectedSailingTrip, room)}
                                className="w-full bg-primary dark:bg-white/10 text-white font-bold py-3 text-xs rounded-xl hover:bg-secondary hover:text-primary transition-all cursor-pointer"
                              >
                                Pesan Kamar Ini
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedSailingTrip.itinerary && selectedSailingTrip.itinerary.length > 0 && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaRoute className="text-secondary" /> Rencana Perjalanan (Itinerary)
                        </h4>
                        <div className="bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 p-6 space-y-4">
                          {selectedSailingTrip.itinerary.map((item, idx) => (
                            <div key={idx} className="flex gap-4 items-start pb-4 border-b border-gray-100 dark:border-white/5 last:border-0 last:pb-0">
                              <span className="text-xs font-extrabold bg-secondary text-primary px-3 py-1 rounded-xl shrink-0">
                                {item.day || `Hari ${idx + 1}`}
                              </span>
                              <p className="text-xs md:text-sm text-gray-600 dark:text-white/80 leading-relaxed font-medium">
                                {item.desc}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedSailingTrip.specs && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaAnchor className="text-secondary" /> Spesifikasi
                          Kapal
                        </h4>
                        <div className="bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden">
                          {Object.entries(selectedSailingTrip.specs).map(
                            ([key, value], idx) => (
                              <div
                                key={key}
                                className={`flex px-4 py-3 text-xs md:text-sm ${idx % 2 === 0 ? "bg-white dark:bg-white/5" : ""}`}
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

                    {selectedSailingTrip.facilities && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaStar className="text-secondary" /> Fasilitas
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          {selectedSailingTrip.facilities.map((fac, idx) => (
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
                )}

                {activeModalTab === "Private Trip" && (
                  <div className="space-y-8 animate-in fade-in duration-300">
                    <p className="text-sm text-gray-600 dark:text-white/60 leading-relaxed">
                      Sewa eksklusif kapal ini untuk rombonganmu. Itinerary bisa
                      disesuaikan, privasi lebih terjaga, dan pengalaman lebih
                      intim.
                    </p>

                    {selectedSailingTrip.privatePricing ? (
                      <div>
                        <h4 className="text-base font-black text-secondary mb-4 uppercase tracking-wider flex items-center gap-2">
                          Harga Charter (Total Kapal)
                        </h4>

                        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
                          {["Fullday", "2D1N", "3D2N", "4D3N"].map((dur) => (
                            <button
                              key={dur}
                              onClick={() => setActivePrivateDuration(dur)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                activePrivateDuration === dur
                                  ? "bg-secondary text-primary shadow-md"
                                  : "bg-gray-100 dark:bg-white/5 text-gray-500 hover:bg-gray-200 dark:hover:bg-white/10"
                              }`}
                            >
                              {dur}
                            </button>
                          ))}
                        </div>

                        {selectedSailingTrip.privatePricing[
                          activePrivateDuration
                        ] ? (
                          <div className="bg-white dark:bg-white/5 rounded-[20px] border border-gray-100 dark:border-white/10 overflow-hidden shadow-sm">
                            <div className="flex px-5 py-4 bg-[#234d52] text-white text-[13px] font-bold tracking-wider">
                              <span className="w-1/2 text-left">
                                Jumlah Tamu
                              </span>
                              <span className="w-1/2 text-right">
                                Total Charter{" "}
                                <span className="font-normal opacity-80">
                                  ({activePrivateDuration})
                                </span>
                              </span>
                            </div>
                            {selectedSailingTrip.privatePricing[
                              activePrivateDuration
                            ].map((item, idx) => (
                              <div
                                key={idx}
                                className={`flex px-5 py-4 text-[15px] ${idx % 2 === 0 ? "bg-white dark:bg-transparent" : "bg-gray-50/50 dark:bg-white/5"}`}
                              >
                                <span className="w-1/2 text-gray-800 dark:text-white/80">
                                  {item.pax}
                                </span>
                                <span className="w-1/2 text-right font-black text-[#234d52] dark:text-white">
                                   {formatIDR(item.price)}
                                 </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl text-center text-sm text-gray-500 border border-gray-100 dark:border-white/10">
                            Harga charter untuk durasi {activePrivateDuration}{" "}
                            belum tersedia. Silakan hubungi kami.
                          </div>
                        )}

                        <button
                          onClick={() => handlePrivateCharterWhatsAppClick(selectedSailingTrip, activePrivateDuration)}
                          className="w-full mt-6 bg-secondary hover:bg-orange-400 text-primary font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl hover:scale-[1.02] cursor-pointer"
                        >
                          <FaWhatsapp size={20} /> Tanya Ketersediaan Private Trip
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center bg-gray-50 dark:bg-white/5 rounded-3xl border border-gray-100 dark:border-white/10">
                        <FaShip className="text-secondary text-3xl mb-4" />
                        <h3 className="text-lg font-black text-primary dark:text-white mb-2">
                          Harga Belum Tersedia
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-white/60 max-w-sm mx-auto mb-6 px-4">
                          Harga charter private untuk kapal ini belum tersedia.
                          Hubungi kami untuk penawaran terbaik.
                        </p>
                        <button
                          onClick={() => handlePrivateCharterWhatsAppClick(selectedSailingTrip, "Custom/Tanya Harga")}
                          className="px-8 bg-secondary hover:bg-orange-400 text-primary font-black py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg hover:scale-[1.02] cursor-pointer"
                        >
                          <FaWhatsapp size={16} /> Hubungi Kami
                        </button>
                      </div>
                    )}

                    {selectedSailingTrip.itinerary && selectedSailingTrip.itinerary.length > 0 && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaRoute className="text-secondary" /> Rencana Perjalanan (Itinerary)
                        </h4>
                        <div className="bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 p-6 space-y-4">
                          {selectedSailingTrip.itinerary.map((item, idx) => (
                            <div key={idx} className="flex gap-4 items-start pb-4 border-b border-gray-100 dark:border-white/5 last:border-0 last:pb-0">
                              <span className="text-xs font-extrabold bg-secondary text-primary px-3 py-1 rounded-xl shrink-0">
                                {item.day || `Hari ${idx + 1}`}
                              </span>
                              <p className="text-xs md:text-sm text-gray-600 dark:text-white/80 leading-relaxed font-medium">
                                {item.desc}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedSailingTrip.specs && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaAnchor className="text-secondary" /> Spesifikasi
                          Kapal
                        </h4>
                        <div className="bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden">
                          {Object.entries(selectedSailingTrip.specs).map(
                            ([key, value], idx) => (
                              <div
                                key={key}
                                className={`flex px-4 py-3 text-xs md:text-sm ${idx % 2 === 0 ? "bg-white dark:bg-white/5" : ""}`}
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

                    {selectedSailingTrip.facilities && (
                      <div>
                        <h4 className="text-base font-black text-primary dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                          <FaStar className="text-secondary" /> Fasilitas
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          {selectedSailingTrip.facilities.map((fac, idx) => (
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
                )}
              </div>
            </div>
          </>
        )}
      </div>
      </div>

      {/* Lightbox Modal */}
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

              {/* Left Navigation Arrow */}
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

              {/* Right Navigation Arrow */}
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

            {/* Image counter at the bottom */}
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

export default TripSailing;
