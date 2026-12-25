/** Whether a typed name is that name: capitals, extra spaces and the way accents are stored do not matter. */
export function sameName(typed: string, name: string): boolean {
  const plain = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");
  return plain(typed) !== "" && plain(typed) === plain(name);
}
