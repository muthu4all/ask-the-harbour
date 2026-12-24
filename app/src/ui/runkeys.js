// The mean of two runs, number by number.
export const runKeys = (a, b) => Object.fromEntries(Object.keys(a).filter((k) => typeof a[k] === 'number').map((k) => [k, (a[k] + b[k]) / 2]));
