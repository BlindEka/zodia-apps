export function splitText(
  text: string,
  maxLength: number,
  splitter?: string | (string | undefined)[],
): string[] {
  if (Array.isArray(splitter)) {
    let result: string[];
    for (const s of splitter) {
      result = splitText(text, maxLength, s);
      if (result.every((t) => t.length <= maxLength)) return result;
    }
    return result!;
  }

  if (splitter === undefined) {
    const result: string[] = [];
    do {
      result.push(text.slice(0, maxLength));
      text = text.slice(maxLength);
    } while (text);
    return result;
  }

  const result: Array<string>[] = [[]];
  text.split(splitter).forEach((t) => {
    if (result[result.length - 1].join(splitter).length + splitter.length + t.length > maxLength) {
      result.push([]);
    }
    result[result.length - 1].push(t);
  });
  return result.map((a) => a.join(splitter));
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
