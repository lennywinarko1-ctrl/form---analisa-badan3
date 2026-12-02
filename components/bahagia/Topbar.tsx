import { IMG_BASE } from "@/lib/bahagia-constants";

export function Topbar() {
  return (
    <div className="topbar">
      <img
        className="logo-left"
        src={`${IMG_BASE}logo-left.png`}
        alt="Healthy Go × dr. Gia Pratama"
      />
      <img
        className="logo-right"
        src={`${IMG_BASE}logo-right.png`}
        alt="Diet Bikin BahaGia"
      />
    </div>
  );
}
