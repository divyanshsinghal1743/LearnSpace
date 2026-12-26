export const coupons = {
  LEARN10: { percentOff: 10, label: "10% off any premium course" },
  STUDENT20: { percentOff: 20, label: "20% student discount" },
}

export function normalizeCoupon(code) {
  return typeof code === "string" ? code.trim().toUpperCase().slice(0, 20) : ""
}

export function applyCoupon(amountInPaise, code) {
  const normalized = normalizeCoupon(code)
  if (!normalized) return { amountInPaise, coupon: null, discountInPaise: 0 }
  const coupon = Object.hasOwn(coupons, normalized) ? coupons[normalized] : null
  if (!coupon) return { error: "That coupon code is not valid." }
  const discountInPaise = Math.round(amountInPaise * coupon.percentOff / 100)
  return { amountInPaise: Math.max(100, amountInPaise - discountInPaise), coupon: normalized, discountInPaise }
}
