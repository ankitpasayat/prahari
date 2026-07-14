export function Sidebar({ flagged }: { flagged: number }) {
  return (
    <nav className="tp2-side">
      <div className="tp2-brand"><span className="gl" /><b>Prahari</b></div>
      <span className="tp2-nav">Overview</span>
      <span className="tp2-nav on">Watchlists</span>
      <span className="tp2-nav">Alerts<span className="ct">{flagged}</span></span>
      <span className="tp2-nav">Census</span>
      <span className="tp2-nav">Reports</span>
      <span className="tp2-nav">Settings</span>
      <div className="tp2-side-notes">
        Clay v1.5 · Sentinel-2 L2A<br />
        MajorTOM grid · 2560 m<br />
        WGS 84 · EPSG 4326<br />
        Processed &amp; stored in-country
      </div>
    </nav>
  )
}
