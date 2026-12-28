import donkeyTrailDivider from "../assets/images/hope/donkey-trail-divider.png";

export default function TrailDivider() {
  return (
    <div className="editorial-container editorial-trail-divider" aria-hidden="true">
      <img src={donkeyTrailDivider} alt="" width="720" height="177" loading="lazy" decoding="async" />
    </div>
  );
}
