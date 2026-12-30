/** Opens a WhatsApp chat, with a message ready to send if given. Null when the number is incomplete. */
export function whatsappLink(phone: string, message?: string): string | null {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 10) return null;
  // Ten digits is an Indian number without its country code.
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
