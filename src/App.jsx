import { useEffect, useState } from "react";
import shopData from "./data/shop.json";
import menuData from "./data/menu.json";
import { validateMenu } from "./data/validateMenu.js";

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

const SHOP = shopData;
const MENU = menuData.categories;

// حماية إضافية: لو menu.json اتعدل غلط، الموقع يقف بصوت عالي مش يعرض سعر فاضي
const menuProblems = validateMenu(menuData);
if (menuProblems.length) {
  throw new Error(
    "src/data/menu.json فيه مشاكل:\n" + menuProblems.join("\n")
  );
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const money = (n) => `${n.toLocaleString("en-US")} ${SHOP.currency}`;

const hasPrice = (v) => typeof v === "number" && Number.isFinite(v);

function priceOptions(item) {
  if (item.prices) {
    return [
      { size: "L", label: SHOP.sizes?.L || "L", value: item.prices.L },
      { size: "M", label: SHOP.sizes?.M || "M", value: item.prices.M },
    ];
  }
  if (hasPrice(item.price)) {
    return [{ size: null, label: null, value: item.price }];
  }
  return [{ size: null, label: null, value: null }];
}

function cartKey(id, size) {
  return size ? `${id}::${size}` : id;
}

/* ------------------------------------------------------------------ */
/* app                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem("testbella-cart");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("testbella-cart", JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  const add = (item, opt) => {
    const key = cartKey(item.id, opt.size);
    setCart((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) {
        return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        {
          key,
          id: item.id,
          name: item.name,
          size: opt.size,
          sizeLabel: opt.label,
          unit: hasPrice(opt.value) ? opt.value : null,
          qty: 1,
        },
      ];
    });
  };

  const setQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    );
  };

  const remove = (key) => setCart((prev) => prev.filter((l) => l.key !== key));

  const count = cart.reduce((s, l) => s + l.qty, 0);
  const total = cart.reduce((s, l) => s + (l.unit || 0) * l.qty, 0);
  const hasOnRequest = cart.some((l) => l.unit === null);

  return (
    <div className="page">
      <Header count={count} onCart={() => setCartOpen(true)} />
      <Hero />
      <HowItWorks />
      <CategoryNav />
      <main className="menu">
        <div className="wrap">
        {MENU.map((cat) => (
          <section className="cat" id={cat.id} key={cat.id}>
            <div className="cat-head">
              <h2>{cat.title}</h2>
              <span className="cat-line" />
              <span className="cat-count"><bdi>{cat.items.length}</bdi> صنف</span>
            </div>
            {cat.note ? <p className="cat-note">{cat.note}</p> : null}
            <div className="grid">
              {cat.items.map((item) => (
                <ItemCard key={item.id} item={item} onAdd={add} />
              ))}
            </div>
          </section>
        ))}
        </div>
      </main>
      <Footer />
      {count > 0 && !cartOpen && (
        <CartBar count={count} total={total} onOpen={() => setCartOpen(true)} />
      )}
      {cartOpen && (
        <CartPanel
          cart={cart}
          total={total}
          hasOnRequest={hasOnRequest}
          onClose={() => setCartOpen(false)}
          onQty={setQty}
          onRemove={remove}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* header                                                              */
/* ------------------------------------------------------------------ */

function Header({ count, onCart }) {
  return (
    <header className="header">
      <div className="wrap header-in">
        <a className="brand" href="#top">
          <img src="/chef.png" alt="" className="brand-mark" />
          <span className="brand-text">
            <strong>{SHOP.nameLatin}</strong>
            <small>{SHOP.tagline}</small>
          </span>
        </a>
        <nav className="nav">
          <a href="#menu">المنيو</a>
          <a href="#how">إزاي تطلب</a>
          <a href={`tel:${SHOP.hotline}`} className="nav-tel" dir="ltr">
            {SHOP.hotlineDisplay}
          </a>
        </nav>
        <button className="cart-btn" onClick={onCart} aria-label="عرض الطلب">
          <BagIcon />
          {count > 0 && <span className="cart-badge">{count}</span>}
        </button>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-glow" />
      <div className="wrap hero-in">
        <div className="hero-copy">
          <span className="hero-kicker">{SHOP.deliveryNote}</span>
          <h1>
            بيتزا وكريب وفطير
            <br />
            على أصوله
          </h1>
          <p>
            اختار من المنيو، ابعتلنا اسمك ورقمك وموقعك، والأوردر يوصلك.
            الدفع عند الاستلام.
          </p>
          <div className="hero-actions">
            <a href="#menu" className="btn btn-gold">
              اطلب دلوقتي
            </a>
            <a href={`tel:${SHOP.hotline}`} className="btn btn-ghost">
              اتصل بينا
            </a>
          </div>
          <p className="hero-vat">{SHOP.vatNote}</p>
        </div>
        <div className="hero-art">
          <img src="/logo.jpg" alt="لوجو تيست بيلا" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* how it works                                                        */
/* ------------------------------------------------------------------ */

function HowItWorks() {
  const steps = [
    { n: "1", t: "اختار من المنيو", d: "حدد الأصناف والكميات والحجم." },
    { n: "2", t: "اكتب بياناتك", d: "اسمك، رقم للتواصل، وموقعك على الخريطة." },
    { n: "3", t: "ابعت على واتساب", d: "الطلب بيتجهز لوحده، اضغط إرسال وخلاص." },
  ];
  return (
    <section className="how" id="how">
      <div className="wrap how-in">
        {steps.map((s) => (
          <div className="step" key={s.n}>
            <span className="step-n">{s.n}</span>
            <div>
              <strong>{s.t}</strong>
              <p>{s.d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* category nav                                                        */
/* ------------------------------------------------------------------ */

function CategoryNav() {
  return (
    <div className="catnav" id="menu">
      <div className="wrap catnav-in">
        {MENU.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.title}
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* item                                                                */
/* ------------------------------------------------------------------ */

function ItemCard({ item, onAdd }) {
  const opts = priceOptions(item);
  return (
    <article className="item">
      <div className="item-body">
        <h3>
          {item.name}
          {item.badge ? <span className="badge">{item.badge}</span> : null}
        </h3>
        {item.description ? (
          <p className="item-desc">{item.description}</p>
        ) : null}
      </div>
      <div className="item-prices">
        {opts.map((o) => (
          <button
            key={o.size || "one"}
            className={`price ${hasPrice(o.value) ? "" : "price-soon"}`}
            onClick={() => onAdd(item, o)}
            aria-label={`أضف ${item.name}${o.label ? " " + o.label : ""}`}
          >
            {o.size && <span className="price-size">{o.size}</span>}
            <span className="price-val">
              {hasPrice(o.value) ? o.value : "عند الطلب"}
            </span>
            <span className="price-plus" aria-hidden="true">
              +
            </span>
          </button>
        ))}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* cart bar                                                            */
/* ------------------------------------------------------------------ */

function CartBar({ count, total, onOpen }) {
  return (
    <button className="cartbar" onClick={onOpen}>
      <span className="cartbar-count">{count}</span>
      <span className="cartbar-label">اعرض طلبك</span>
      <span className="cartbar-total">{money(total)}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* cart panel + order form                                             */
/* ------------------------------------------------------------------ */

function CartPanel({ cart, total, hasOnRequest, onClose, onQty, onRemove }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [geo, setGeo] = useState("idle"); // idle | loading | ok | error
  const [errors, setErrors] = useState({});

  // Once the browser has definitely failed we stop requiring the location:
  // the customer sends the order, then sends the pin in the same WhatsApp chat.
  const geoFailed = geo === "error";
  const GEO_FAILED_NOTE =
    "مقدرناش نجيب موقعك من المتصفح. ابعت الأوردر عادي، وبعدها ابعت اللوكيشن في نفس محادثة واتساب، والمطعم هيطلبه منك لو مش وصله.";

  const shareLocation = () => {
    const fail = () => setGeo("error");

    // Only bail on a definite "not secure"; older browsers leave this undefined.
    if (window.isSecureContext === false) {
      fail();
      return;
    }
    if (!navigator.geolocation || !navigator.geolocation.getCurrentPosition) {
      fail();
      return;
    }

    setGeo("loading");

    let done = false;
    const ok = (pos) => {
      if (done) return;
      done = true;
      const { latitude, longitude } = pos.coords;
      setLocation(`https://maps.google.com/?q=${latitude},${longitude}`);
      setGeo("ok");
      setErrors((e) => ({ ...e, location: undefined }));
    };

    const ask = (highAccuracy, timeout, onFail) => {
      navigator.geolocation.getCurrentPosition(ok, onFail, {
        enableHighAccuracy: highAccuracy,
        timeout,
        maximumAge: highAccuracy ? 0 : 60000,
      });
    };

    // Attempt 1: quick coarse fix, cached value allowed. iOS answers this at
    // once; asking for a precise fix first is what hangs indoors.
    ask(false, 8000, (err) => {
      if (done) return;
      // A real "no" from the customer is final: do not prompt a second time.
      if (err && err.code === 1) {
        fail();
        return;
      }
      // Timed out or no fix: one more try, this time asking for precision.
      ask(true, 12000, () => {
        if (done) return;
        fail();
      });
    });
  };

  const validate = () => {
    const e = {};
    if (name.trim().length < 3) e.name = "اكتب اسمك (3 حروف على الأقل)";
    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 9) e.phone = "اكتب رقم تواصل صحيح";
    if (!geoFailed && location.trim().length < 4)
      e.location = "ابعت موقعك أو اكتب عنوانك بالتفصيل";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildMessage = () => {
    const lines = [];
    lines.push(`*طلب جديد من موقع ${SHOP.nameLatin}*`);
    lines.push("");
    lines.push(`الاسم: ${name.trim()}`);
    lines.push(`رقم التواصل: ${phone.trim()}`);
    lines.push(
      location.trim()
        ? `الموقع: ${location.trim()}`
        : "الموقع: هيتبعت في نفس المحادثة بعد الأوردر"
    );
    lines.push("");
    lines.push("*الطلب:*");
    cart.forEach((l, i) => {
      const size = l.sizeLabel ? ` (${l.sizeLabel})` : "";
      const price = l.unit === null ? "السعر عند الطلب" : money(l.unit * l.qty);
      lines.push(`${i + 1}. ${l.name}${size} × ${l.qty} — ${price}`);
    });
    lines.push("");
    lines.push(`*الإجمالي: ${money(total)}*`);
    if (hasOnRequest) lines.push("(فيه أصناف سعرها عند الطلب، هيتحدد مع المحل)");
    lines.push(SHOP.vatNote);
    if (notes.trim()) {
      lines.push("");
      lines.push(`ملاحظات: ${notes.trim()}`);
    }
    return lines.join("\n");
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const url = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(
      buildMessage()
    )}`;
    window.open(url, "_blank", "noopener");
  };

  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label="طلبك">
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-head">
          <h2>طلبك</h2>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق">
            ✕
          </button>
        </div>

        <div className="sheet-scroll">
          {cart.length === 0 ? (
            <p className="empty">لسه مفيش حاجة في الطلب. اختار من المنيو.</p>
          ) : (
            <ul className="lines">
              {cart.map((l) => (
                <li key={l.key} className="line">
                  <div className="line-main">
                    <strong>
                      {l.name}
                      {l.sizeLabel ? (
                        <span className="line-size">{l.sizeLabel}</span>
                      ) : null}
                    </strong>
                    <span className="line-price">
                      {l.unit === null ? "عند الطلب" : money(l.unit * l.qty)}
                    </span>
                  </div>
                  <div className="line-ctl">
                    <div className="stepper">
                      <button onClick={() => onQty(l.key, -1)} aria-label="أقل">
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button onClick={() => onQty(l.key, 1)} aria-label="أكتر">
                        +
                      </button>
                    </div>
                    <button className="link-btn" onClick={() => onRemove(l.key)}>
                      احذف
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {cart.length > 0 && (
            <div className="totals">
              <span>الإجمالي</span>
              <strong>{money(total)}</strong>
            </div>
          )}
          {hasOnRequest && (
            <p className="tiny">
              الأصناف المكتوب عليها «عند الطلب» سعرها بيتحدد مع المحل.
            </p>
          )}
          <p className="tiny">{SHOP.vatNote}</p>

          {cart.length > 0 && (
            <form className="form" onSubmit={submit} noValidate>
              <h3 className="form-title">بيانات التوصيل</h3>

              <label className="field">
                <span>
                  الاسم <b>*</b>
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اسمك بالكامل"
                  autoComplete="name"
                />
                {errors.name && <em className="err">{errors.name}</em>}
              </label>

              <label className="field">
                <span>
                  رقم تاني للتواصل <b>*</b>
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                  dir="ltr"
                />
                {errors.phone && <em className="err">{errors.phone}</em>}
              </label>

              <div className="field">
                <span>
                  الموقع {!geoFailed && <b>*</b>}
                </span>
                <button
                  type="button"
                  className="geo-btn"
                  onClick={shareLocation}
                  disabled={geo === "loading"}
                >
                  {geo === "ok" ? <CheckIcon /> : <PinIcon />}
                  {geo === "loading"
                    ? "بنجيب موقعك…"
                    : geo === "ok"
                    ? "تم تحديد موقعك — اضغط تحديث لو غيّرته"
                    : "ابعت موقعي دلوقتي"}
                </button>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (e.target.value.trim().length >= 4)
                      setErrors((x) => ({ ...x, location: undefined }));
                  }}
                  placeholder={
                    geoFailed
                      ? "لو حابب، الزق لينك موقعك من جوجل ماب (اختياري)"
                      : "أو الزق لينك الموقع من جوجل ماب، أو اكتب العنوان"
                  }
                  dir="auto"
                />
                {geoFailed && <em className="err">{GEO_FAILED_NOTE}</em>}
                {errors.location && <em className="err">{errors.location}</em>}
              </div>

              <label className="field">
                <span>ملاحظات (اختياري)</span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثلاً: من غير بصل، الجرس معطل…"
                />
              </label>

              <button type="submit" className="btn btn-wa">
                <WaIcon /> ابعت الأوردر على واتساب
              </button>
              <p className="tiny center">
                هيتفتح واتساب والطلب جاهز — اضغط إرسال وهنستلمه على طول.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          <img src="/chef.png" alt="" />
          <div>
            <strong>{SHOP.nameLatin}</strong>
            <p>{SHOP.tagline}</p>
          </div>
        </div>
        <div className="footer-col">
          <h4>اطلب</h4>
          <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer">
            واتساب
          </a>
          <a href={`tel:${SHOP.hotline}`} dir="ltr">
            {SHOP.hotlineDisplay}
          </a>
        </div>
        <div className="footer-col">
          <h4>المنيو</h4>
          {MENU.slice(0, 4).map((c) => (
            <a key={c.id} href={`#${c.id}`}>
              {c.title}
            </a>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <span>{SHOP.vatNote}</span>
        <span>© {new Date().getFullYear()} {SHOP.nameLatin}</span>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* icons                                                               */
/* ------------------------------------------------------------------ */

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7h12l1.2 12.2a1 1 0 0 1-1 1.1H5.8a1 1 0 0 1-1-1.1L6 7Z" />
      <path d="M9 7V6a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.02.07-1.75-.15-.43-.13-.99-.33-1.7-.64-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.19 1.04-2.49.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.75 1.24 1.61 2.01 1.11.99 2.05 1.3 2.35 1.45.3.15.47.13.65-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.71.81 2 .95.3.15.5.22.57.35.07.13.07.75-.17 1.43Z" />
    </svg>
  );
}
