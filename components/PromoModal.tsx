"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { IconWhatsApp } from "@/components/icons"; // module 99104

interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const PROMO_END_DATE = new Date("2026-08-25T23:59:59");
const PROMO_CTA_URL =
  "https://gass.healthygo.id/cta?p=B77C53D035CD9E63650AD1944E3324B6&divisi=lead&msg=PROMO+ID+%5B_gid_%5D%25break%25%25break%25Hai+Minthy%2C+saya+mau+redeem+disc+up+to+40%25+(Sumber%3A+Voucher-LP)%25break%25%25break%25*mohon+untuk+tidak+menghapus+promo+ID";

function useCountdown(targetDate: Date): CountdownTime {
  const [timeLeft, setTimeLeft] = useState<CountdownTime>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    function calculateTimeLeft(): CountdownTime {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      const minutes = Math.floor((diff % 3_600_000) / 60_000);
      const seconds = Math.floor((diff % 60_000) / 1_000);

      return { days, hours, minutes, seconds };
    }

    const initId = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 0);
    const intervalId = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => {
      clearTimeout(initId);
      clearInterval(intervalId);
    };
  }, [targetDate]);

  return timeLeft;
}

export default function PromoModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { days, hours, minutes, seconds } = useCountdown(PROMO_END_DATE);
  const pathname = usePathname();

  const isExcludedRoute =
    pathname === "/cek-skor-bahagia" || pathname.startsWith("/nutfacts");

  useEffect(() => {
    if (isExcludedRoute) return;

    const timerId = setTimeout(() => {
      if (Date.now() < PROMO_END_DATE.getTime()) {
        setIsOpen(true);
      }
    }, 5000);

    return () => clearTimeout(timerId);
  }, [isExcludedRoute]);

  if (isExcludedRoute || !isOpen) {
    return null;
  }

  const countdownItems = [
    { value: days, label: "Hari" },
    { value: hours, label: "Jam" },
    { value: minutes, label: "Menit" },
    { value: seconds, label: "Detik" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <a
          href={PROMO_CTA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block w-full aspect-video"
        >
          <Image
            src="/images/banner/promo-modal-17.jpeg"
            alt="Promo Spesial"
            fill
            className="object-cover"
            priority
          />
        </a>

        <div className="bg-[#21372E] px-6 py-4 text-white text-center">
          <p className="text-sm font-poppins font-semibold mb-3 tracking-wide uppercase opacity-80">
            Penawaran berakhir dalam
          </p>

          <div className="flex justify-center gap-3">
            {countdownItems.map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="bg-white text-[#21372E] font-bebas-neue text-3xl w-14 h-14 flex items-center justify-center rounded-lg leading-none">
                  {String(value).padStart(2, "0")}
                </span>
                <span className="text-xs mt-1 font-poppins opacity-70">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <a
            href={PROMO_CTA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-[#249966] border border-white text-white font-bold text-sm text-center py-3 rounded mt-5 animate-shake-cta"
          >
            <IconWhatsApp size={18} />
            Klaim Promo Sekarang
          </a>
        </div>

        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 bg-white/90 hover:bg-white text-gray-800 rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold shadow transition"
          aria-label="Tutup"
        >
          ×
        </button>
      </div>
    </div>
  );
}