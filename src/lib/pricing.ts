export interface PriceInput {
  startDate: Date;
  endDate: Date;
  dailyPrice: number;
  weeklyPrice?: number | null;
  monthlyPrice?: number | null;
  securityDeposit: number;
  commissionRate?: number;
  discountPercent?: number;
  maxDiscount?: number;
}

export interface PriceBreakdown {
  durationDays: number;
  pricingTier: "DAILY" | "WEEKLY" | "MONTHLY";
  effectiveDailyRate: number;
  subtotal: number;
  discountAmount: number;
  securityDeposit: number;
  platformFee: number;
  ownerPayout: number;
  totalAmount: number;
}

export function calculateRentalPricing(input: PriceInput): PriceBreakdown {
  const msPerDay = 1000 * 60 * 60 * 24;
  const rawDiff = Math.ceil(
    (input.endDate.getTime() - input.startDate.getTime()) / msPerDay
  );
  const durationDays = Math.max(1, rawDiff);

  let subtotal = durationDays * input.dailyPrice;
  let pricingTier: "DAILY" | "WEEKLY" | "MONTHLY" = "DAILY";

  if (durationDays >= 30 && input.monthlyPrice && input.monthlyPrice > 0) {
    const months = Math.floor(durationDays / 30);
    const remDays = durationDays % 30;
    subtotal = months * input.monthlyPrice + remDays * input.dailyPrice;
    pricingTier = "MONTHLY";
  } else if (durationDays >= 7 && input.weeklyPrice && input.weeklyPrice > 0) {
    const weeks = Math.floor(durationDays / 7);
    const remDays = durationDays % 7;
    subtotal = weeks * input.weeklyPrice + remDays * input.dailyPrice;
    pricingTier = "WEEKLY";
  }

  subtotal = Number(subtotal.toFixed(2));

  let discountAmount = 0;
  if (input.discountPercent && input.discountPercent > 0) {
    discountAmount = (subtotal * input.discountPercent) / 100;
    if (input.maxDiscount && input.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, input.maxDiscount);
    }
    discountAmount = Number(discountAmount.toFixed(2));
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const commissionRate = input.commissionRate ?? 0.1;
  const platformFee = Number((discountedSubtotal * commissionRate).toFixed(2));
  const ownerPayout = Number((discountedSubtotal - platformFee).toFixed(2));
  const securityDeposit = Number((input.securityDeposit || 0).toFixed(2));
  const totalAmount = Number((discountedSubtotal + securityDeposit).toFixed(2));
  const effectiveDailyRate = Number((subtotal / durationDays).toFixed(2));

  return {
    durationDays,
    pricingTier,
    effectiveDailyRate,
    subtotal,
    discountAmount,
    securityDeposit,
    platformFee,
    ownerPayout,
    totalAmount,
  };
}
