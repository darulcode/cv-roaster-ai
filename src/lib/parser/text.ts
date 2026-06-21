export const MAX_CV_CHARACTERS = Number(process.env.MAX_CV_CHAR_LENGTH ?? 20_000);
export const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE_MB ?? 5) * 1024 * 1024;

export function cleanCvText(input: string) {
  return input
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[\t ]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_CV_CHARACTERS);
}
