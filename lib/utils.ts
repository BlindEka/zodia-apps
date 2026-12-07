export function splitText(
  text: string,
  maxBytesLength: number,
  splitter?: string | string[],
): [string[], string] {
  if (Array.isArray(splitter)) {
    for (const s of splitter) {
      const [chunks, sep] = splitText(text, maxBytesLength, s);
      if (chunks.every((t) => Buffer.from(t).length <= maxBytesLength)) return [chunks, sep];
    }
    return splitText(text, maxBytesLength)
  }

  if (!splitter) {
    let bytes = Buffer.from(text)
    const result: string[] = [];
    while (bytes.length) {
      result.push(bytes.slice(0, maxBytesLength).toString('utf-8'));
      bytes = bytes.slice(maxBytesLength);
    } ;
    return [result, ''];
  }

  const result: Array<string>[] = [[]];
  text.split(splitter).forEach((t) => {
    if (Buffer.from(result[result.length - 1].concat([t]).join(splitter)).length> maxBytesLength) {
      result.push([]);
    }
    result[result.length - 1].push(t);
  });
  return [result.map((a) => a.join(splitter)), splitter];
}

export function announceScreenReader(text: string) {
  const container = document.getElementById("sr-notification");
  if (!container) return;
  const elem = document.createElement("div");
  elem.className = "sr-only";
  elem.textContent = text;
  container.append(elem);
  setTimeout(() => {
    elem.remove();
  }, 200);
}
