/**
 * فحص ملف المنيو (src/data/menu.json)
 *
 * الهدف: لو فيه غلطة في التعديل، البناء يقف ويقول الغلطة فين
 * بدل ما الموقع يطلع بسعر فاضي أو صنف مكسور.
 *
 * بيشتغل من:
 *   npm run dev    /  npm run build   (scripts/validate-menu.mjs)
 *   وكمان وقت تشغيل الموقع (App.jsx) كحماية إضافية
 */

const SIZES = ["L", "M"];

const isPrice = (v) => typeof v === "number" && Number.isFinite(v) && v > 0;

export function validateMenu(menu) {
  const problems = [];

  if (!menu || typeof menu !== "object") {
    return ["الملف لازم يكون كائن JSON فيه categories."];
  }
  if (!Array.isArray(menu.categories) || menu.categories.length === 0) {
    return ["categories لازم تكون مصفوفة فيها قسم واحد على الأقل."];
  }

  const catIds = new Set();
  const itemIds = new Set();

  menu.categories.forEach((cat, ci) => {
    const where = `categories[${ci}]`;

    if (!cat || typeof cat !== "object") {
      problems.push(`${where}: القسم لازم يكون كائن JSON.`);
      return;
    }
    if (typeof cat.id !== "string" || !cat.id.trim()) {
      problems.push(`${where}: لازم id نصّي غير فاضي.`);
    } else if (catIds.has(cat.id)) {
      problems.push(`${where}: الـ id "${cat.id}" مكرر في قسم تاني.`);
    } else {
      catIds.add(cat.id);
    }
    if (typeof cat.title !== "string" || !cat.title.trim()) {
      problems.push(`${where}: لازم title (اسم القسم) نصّي غير فاضي.`);
    }
    if (cat.note !== undefined && typeof cat.note !== "string") {
      problems.push(`${where}.note: لازم يكون نص.`);
    }
    if (!Array.isArray(cat.items)) {
      problems.push(`${where}.items: لازم تكون مصفوفة.`);
      return;
    }

    cat.items.forEach((item, ii) => {
      const at = `${where}.items[${ii}]${item && item.id ? ` (${item.id})` : ""}`;

      if (!item || typeof item !== "object") {
        problems.push(`${at}: الصنف لازم يكون كائن JSON.`);
        return;
      }
      if (typeof item.id !== "string" || !item.id.trim()) {
        problems.push(`${at}: لازم id نصّي غير فاضي.`);
      } else if (itemIds.has(item.id)) {
        problems.push(`${at}: الـ id "${item.id}" مكرر في صنف تاني.`);
      } else {
        itemIds.add(item.id);
      }
      if (typeof item.name !== "string" || !item.name.trim()) {
        problems.push(`${at}: لازم name (اسم الصنف) نصّي غير فاضي.`);
      }
      if (item.description !== undefined && typeof item.description !== "string") {
        problems.push(`${at}.description: لازم يكون نص.`);
      }
      if (item.badge !== undefined && typeof item.badge !== "string") {
        problems.push(`${at}.badge: لازم يكون نص.`);
      }

      const shapes = [
        item.price !== undefined ? "price" : null,
        item.prices !== undefined ? "prices" : null,
        item.priceOnRequest === true ? "priceOnRequest" : null,
      ].filter(Boolean);

      if (shapes.length === 0) {
        problems.push(
          `${at}: مفيش سعر. حط "price": 120 أو "prices": { "L": 270, "M": 185 } أو "priceOnRequest": true.`
        );
        return;
      }
      if (shapes.length > 1) {
        problems.push(
          `${at}: فيه أكتر من طريقة سعر (${shapes.join(" + ")}). سيب واحدة بس.`
        );
        return;
      }

      if (shapes[0] === "price" && !isPrice(item.price)) {
        problems.push(
          `${at}.price: لازم رقم أكبر من صفر، من غير علامات تنصيص ومن غير "ج.م". القيمة الحالية: ${JSON.stringify(
            item.price
          )}`
        );
      }

      if (shapes[0] === "prices") {
        const p = item.prices;
        if (!p || typeof p !== "object" || Array.isArray(p)) {
          problems.push(`${at}.prices: لازم يكون { "L": رقم, "M": رقم }.`);
          return;
        }
        const keys = Object.keys(p);
        const unknown = keys.filter((k) => !SIZES.includes(k));
        if (unknown.length) {
          problems.push(
            `${at}.prices: مفاتيح غير معروفة (${unknown.join(", ")}). المسموح: L و M.`
          );
        }
        if (keys.length === 0) {
          problems.push(`${at}.prices: فاضي.`);
        }
        let anyPrice = false;
        keys.forEach((k) => {
          const v = p[k];
          if (v === null) return; // مقصود: الحجم ده سعره عند الطلب
          if (!isPrice(v)) {
            problems.push(
              `${at}.prices.${k}: لازم رقم أكبر من صفر أو null. القيمة الحالية: ${JSON.stringify(v)}`
            );
          } else {
            anyPrice = true;
          }
        });
        if (!anyPrice && keys.length > 0) {
          problems.push(
            `${at}.prices: كل الأحجام null — استخدم "priceOnRequest": true بدلها.`
          );
        }
      }

      if (item.priceOnRequest !== undefined && typeof item.priceOnRequest !== "boolean") {
        problems.push(`${at}.priceOnRequest: لازم true أو false.`);
      }
    });
  });

  return problems;
}

export default validateMenu;
