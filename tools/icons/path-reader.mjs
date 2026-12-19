export function pathReader(d) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  let i = 0;
  const num = () => +tokens[i++];
  const flag = () => {
    // Arc flags may be packed without separators ("a2 2 0 011 1"); the tokenizer splits "011" as one number.
    const t = tokens[i];
    if (t.length > 1 && /^[01]/.test(t)) {
      tokens[i] = t.slice(1);
      return +t[0];
    }
    i++;
    return +t;
  };
  const more = () => i < tokens.length;
  const command = (current) => (/[a-zA-Z]/.test(tokens[i]) ? tokens[i++] : current);
  return { num, flag, more, command };
}
