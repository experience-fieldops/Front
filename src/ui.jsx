export const EMAIL = /^\S+@\S+\.\S+$/;

export const bc = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s/g, "");

export const fd = (s) => {
  const p = (s || "").split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : s;
};

export const Icon = ({ n, className, size }) => (
  <svg className={className} width={size} height={size} aria-hidden="true">
    <use href={"#" + n} />
  </svg>
);

export const Badge = ({ s }) => <span className={"badge " + bc(s)}>{s}</span>;

export const Empty = ({ children }) => <div className="empty">{children}</div>;

export const Stat = ({ label, value, icon, sub }) => (
  <div className="card stat">
    <div className="ico"><Icon n={icon} /></div>
    <div><small>{label}</small><strong>{value}</strong><span>{sub}</span></div>
  </div>
);
