"use client";
import { Home, Map, Star, MessageSquare, Users, X, PhoneCall } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useState, useEffect } from "react";

const Navbar = () => {
  const [active, setActive] = useState("home");
  const [showCSModal, setShowCSModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [formData, setFormData] = useState({
    nama: "",
    whatsapp: "",
    jumlahPax: "",
    bulanTanggal: "",
    adults: 1,
    kids: 0,
    jenisTrip: "Darat",
    durasiTrip: "3D2N",
    budgetTrip: "Standart",
    requestKhusus: "",
  });

  const navItems = [
    { id: "trip", icon: Map, label: "Trip" },
    { id: "review", icon: Star, label: "Review" },
    { id: "home", icon: Home, label: "Home" },
    { id: "team", icon: Users, label: "Team" },
    { id: "faq", icon: MessageSquare, label: "FAQ" },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-active");
          }
        });
      },
      { threshold: 0.1 }
    );

    // Observe initial elements
    const elements = document.querySelectorAll(".reveal");
    elements.forEach((el) => observer.observe(el));

    // Watch for dynamically added elements (like when switching tabs/categories)
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) { // ELEMENT_NODE
            if (node.classList.contains("reveal")) {
              observer.observe(node);
            }
            node.querySelectorAll(".reveal").forEach((el) => {
              observer.observe(el);
            });
          }
        });
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  const handleScroll = (id) => {
    setActive(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();

    // Kirim data ke Google Sheets di background (non-blocking)
    const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_SHEET_URL;
    if (bookingUrl && !bookingUrl.includes("TXXX")) {
      fetch(bookingUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify(formData),
      })
        .then(() => console.log("Booking berhasil disimpan ke Google Sheets"))
        .catch((err) => console.error("Gagal menyimpan booking ke Google Sheets:", err));
    }

    const message = `Nama: ${formData.nama}
Whatsapp: ${formData.whatsapp}
Jumlah Pax: ${formData.jumlahPax}
Bulan & Tgl: ${formData.bulanTanggal}
Berapa Adult & Berapa Kids: ${formData.adults} Adult & ${formData.kids} Kids
Jenis Trip: ${formData.jenisTrip}
Durasi Trip: ${formData.durasiTrip}
Budget Trip: ${formData.budgetTrip}
Request Khusus: ${formData.requestKhusus || "-"}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/6285111046001?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
    setShowBookingModal(false);
  };

  return (
    <>
      <nav className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md flex flex-col gap-2 pointer-events-none">
        {/* Yellow Buttons row */}
        <div className="between flex justify-between items-center w-full px-1 pointer-events-auto">
          {/* Button CS */}
          <button
            onClick={() => setShowCSModal(true)}
            className="bg-secondary text-primary hover:bg-secondary/95 active:scale-95 transition-all duration-300 font-extrabold text-[11px] md:text-xs py-2 px-4 rounded-full shadow-md border border-primary/10 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
          >
            <PhoneCall size={14} className="stroke-[2.5]" />
            CS
          </button>

          {/* Button Booking Custom */}
          <button
            onClick={() => setShowBookingModal(true)}
            className="bg-secondary text-primary hover:bg-secondary/95 active:scale-95 transition-all duration-300 font-extrabold text-[11px] md:text-xs py-2 px-4 rounded-full shadow-md border border-primary/10 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
          >
            <Map size={14} className="stroke-[2.5]" />
            Booking
          </button>
        </div>

        {/* Original Navbar Icons row */}
        <div className="w-full bg-white/80 backdrop-blur-xl border border-primary/10 rounded-2xl md:rounded-3xl shadow-2xl shadow-primary/20 p-1.5 md:p-2 pointer-events-auto">
          <div className="flex justify-around items-center">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleScroll(item.id)}
                className={`flex flex-col items-center gap-0.5 md:gap-1 p-1.5 md:p-2 transition-all duration-300 rounded-xl md:rounded-2xl ${active === item.id
                  ? "bg-primary text-white scale-105 md:scale-110 px-3 md:px-4"
                  : "text-primary/60 hover:text-primary hover:bg-primary/5"
                  }`}
              >
                <item.icon
                  size={18}
                  className="md:w-5 md:h-5"
                  strokeWidth={active === item.id ? 2.5 : 2}
                />
                <span
                  className={`text-[8px] md:text-[10px] font-bold uppercase tracking-wider ${active === item.id ? "block" : "hidden"
                    }`}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* CS Choice Popup Modal */}
      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          showCSModal ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={() => setShowCSModal(false)}
      >
        <div
          className={`bg-white dark:bg-[#081a1c] border border-primary/10 dark:border-white/10 rounded-[24px] w-full max-w-sm overflow-hidden shadow-2xl p-6 relative transition-all duration-500 ease-apple transform ${
            showCSModal ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setShowCSModal(false)}
            className="absolute top-4 right-4 text-primary/60 hover:text-primary dark:text-white/60 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-6 mt-2">
            <h3 className="text-lg font-black text-primary dark:text-white">Hubungi Customer Service</h3>
            <p className="text-xs text-gray-500 dark:text-white/60 mt-1">
              Silakan pilih salah satu Customer Service kami untuk konsultasi perjalanan Anda
            </p>
          </div>

          <div className="space-y-3">
            {/* CS 1 Button */}
            <a
              href="https://wa.me/6285111046001"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowCSModal(false)}
              className="flex items-center gap-4 bg-[#edf3f3] dark:bg-white/5 hover:bg-primary/5 dark:hover:bg-white/10 p-4 rounded-2xl border border-primary/5 transition-all group"
            >
              <div className="w-10 h-10 shrink-0 bg-primary rounded-full flex items-center justify-center text-secondary">
                <FaWhatsapp size={20} />
              </div>
              <div className="text-left flex-1 min-w-0">
                <p className="text-[10px] text-gray-500 dark:text-white/40 font-bold uppercase tracking-wider">
                  CS 1 Open Trip
                </p>
                <p className="text-sm font-black text-primary dark:text-white mt-0.5">+62 8511-1046-001</p>
              </div>
            </a>

            {/* CS 2 Button */}
            <a
              href="https://wa.me/6285857759404"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowCSModal(false)}
              className="flex items-center gap-4 bg-[#edf3f3] dark:bg-white/5 hover:bg-primary/5 dark:hover:bg-white/10 p-4 rounded-2xl border border-primary/5 transition-all group"
            >
              <div className="w-10 h-10 shrink-0 bg-primary rounded-full flex items-center justify-center text-secondary">
                <FaWhatsapp size={20} />
              </div>
              <div className="text-left flex-1 min-w-0">
                <p className="text-[10px] text-gray-500 dark:text-white/40 font-bold uppercase tracking-wider">
                  CS 2 Private Trip
                </p>
                <p className="text-sm font-black text-primary dark:text-white mt-0.5">+62 8585-7759-404</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Booking Custom Popup Modal */}
      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all duration-500 ease-apple ${
          showBookingModal ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={() => setShowBookingModal(false)}
      >
        <div
          className={`bg-white dark:bg-[#081a1c] border border-primary/10 dark:border-white/10 rounded-[28px] w-full max-w-lg overflow-hidden shadow-2xl relative transition-all duration-500 ease-apple transform ${
            showBookingModal ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setShowBookingModal(false)}
            className="absolute top-4 right-4 text-primary/60 hover:text-primary dark:text-white/60 dark:hover:text-white transition-colors cursor-pointer z-10 bg-white/80 dark:bg-black/50 p-1 rounded-full backdrop-blur-sm"
          >
            <X size={20} />
          </button>

          <div className="p-6 max-h-[85vh] overflow-y-auto">
            <div className="mb-6 text-center">
              <h3 className="text-xl font-black text-primary dark:text-white">Booking Custom Trip</h3>
              <p className="text-xs text-gray-500 dark:text-white/60 mt-1">
                Rencanakan liburan impian Anda. Isi detail di bawah ini dan konsultasikan dengan CS 1 kami.
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Nama */}
              <div>
                <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                  Nama <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  required
                  placeholder="Nama Lengkap Anda"
                  className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                />
              </div>

              {/* Whatsapp */}
              <div>
                <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                  Whatsapp <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleInputChange}
                  required
                  placeholder="Contoh: 08123456789"
                  className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Jumlah Pax */}
                <div>
                  <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                    Jumlah Pax <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="jumlahPax"
                    value={formData.jumlahPax}
                    onChange={handleInputChange}
                    required
                    min="1"
                    placeholder="Contoh: 5"
                    className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                  />
                </div>

                {/* Bulan & Tgl */}
                <div>
                  <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                    Bulan & Tgl <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="bulanTanggal"
                    value={formData.bulanTanggal}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                  />
                </div>
              </div>

              {/* Adult & Kids side-by-side */}
              <div>
                <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1.5 uppercase tracking-wider">
                  Berapa Adult & Berapa Kids <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-white/60 w-12 font-medium">Adult:</span>
                    <input
                      type="number"
                      name="adults"
                      value={formData.adults}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all text-center"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-white/60 w-12 font-medium">Kids:</span>
                    <input
                      type="number"
                      name="kids"
                      value={formData.kids}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all text-center"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Jenis Trip */}
                <div>
                  <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                    Jenis Trip
                  </label>
                  <select
                    name="jenisTrip"
                    value={formData.jenisTrip}
                    onChange={handleInputChange}
                    className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                  >
                    <option value="Darat" className="text-primary dark:text-dark">Darat</option>
                    <option value="Overland" className="text-primary dark:text-dark">Overland</option>
                    <option value="Sailing" className="text-primary dark:text-dark">Sailing</option>
                    <option value="Special" className="text-primary dark:text-dark">Special</option>
                  </select>
                </div>

                {/* Durasi Trip */}
                <div>
                  <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                    Durasi Trip <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="durasiTrip"
                    value={formData.durasiTrip}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                  >
                    <option value="Fullday" className="text-primary dark:text-dark">Fullday</option>
                    <option value="2D1N" className="text-primary dark:text-dark">2D1N</option>
                    <option value="3D2N" className="text-primary dark:text-dark">3D2N</option>
                    <option value="4D3N" className="text-primary dark:text-dark">4D3N</option>
                  </select>
                </div>
              </div>

              {/* Budget Trip */}
              <div>
                <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                  Budget Trip
                </label>
                <select
                  name="budgetTrip"
                  value={formData.budgetTrip}
                  onChange={handleInputChange}
                  className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all"
                >
                  <option value="Standart" className="text-primary dark:text-dark">
                    Standart
                  </option>
                  <option value="Middle" className="text-primary dark:text-dark">
                    Middle
                  </option>
                  <option value="Luxury" className="text-primary dark:text-dark">
                    Luxury
                  </option>
                </select>
              </div>

              {/* Request Khusus */}
              <div>
                <label className="block text-xs font-bold text-primary/80 dark:text-white/80 mb-1 uppercase tracking-wider">
                  Request Khusus
                </label>
                <textarea
                  name="requestKhusus"
                  value={formData.requestKhusus}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Tulis jika ada permintaan khusus (contoh: makanan halal, kursi bayi, dll.)"
                  className="w-full bg-[#edf3f3]/50 dark:bg-white/5 border border-primary/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-primary dark:text-white focus:outline-none focus:border-secondary transition-all resize-none"
                ></textarea>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-secondary hover:bg-secondary/90 text-primary font-black py-3 px-4 rounded-full flex items-center justify-center gap-2 transition-all shadow-lg text-sm uppercase tracking-wider cursor-pointer mt-2"
              >
                <FaWhatsapp size={18} />
                WUJUDKAN TRIP NYA SEKARANG
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
