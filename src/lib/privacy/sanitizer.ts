const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN = /(?<!\d)(?:\+?62|0)(?:[\s.-]?\d){8,13}(?!\d)/g;
const ID_PATTERN = /\b\d{16}\b/g;
const PERSONAL_URL_PATTERN = /https?:\/\/(?:www\.)?(?:linkedin\.com\/in|github\.com|gitlab\.com|behance\.net|dribbble\.com)\/[^\s)]+/gi;
const ADDRESS_LINE_PATTERN = /^(?:alamat|address|domisili)\s*:\s*.+$/gim;

export function sanitizeCvText(input: string) {
  return input
    .replace(EMAIL_PATTERN, "[EMAIL]")
    .replace(PHONE_PATTERN, "[PHONE]")
    .replace(ID_PATTERN, "[IDENTITY_NUMBER]")
    .replace(PERSONAL_URL_PATTERN, "[PERSONAL_LINK]")
    .replace(ADDRESS_LINE_PATTERN, "Alamat: [ADDRESS]");
}

export function sanitizePublicText(input: string) {
  return sanitizeCvText(input).replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}\b/g, "[NAME]");
}
