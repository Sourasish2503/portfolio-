export const int = (n: number) => Math.round(n).toLocaleString("en-GB");
export const pounds = (n: number) => "£" + int(n);
export const pct = (n: number, digits = 0) => (n * 100).toFixed(digits) + "%";
export const days = (n: number) => {
  const d = Math.round(n);
  return d === 1 ? "1 day" : `${int(d)} days`;
};
export const count = (n: number, one: string, many = one + "s") => `${int(n)} ${n === 1 ? one : many}`;
