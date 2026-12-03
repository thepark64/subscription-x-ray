/**
 * Validates and normalizes a customer mobile number to 10 digits for Cashfree checkout.
 * Rejects empty inputs and placeholder repeated-digit numbers like 9999999999.
 */
export function normalizeCustomerPhone(phone?: string): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 10) return null;

  let candidate = digits;
  if (digits.length === 11 && digits.startsWith("0")) {
    candidate = digits.slice(1);
  } else if (digits.length > 10) {
    candidate = digits.slice(-10);
  }

  if (candidate.length !== 10) return null;
  if (/^(\d)\1{9}$/.test(candidate)) return null;
  return candidate;
}
