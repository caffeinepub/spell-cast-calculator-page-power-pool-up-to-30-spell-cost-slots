/**
 * Safely parse a string to a non-negative number.
 * Returns null if the input is invalid (negative, NaN, or non-numeric).
 * Returns the parsed number if valid.
 * Empty strings are treated as invalid and return null.
 */
export function parseNonNegativeNumber(value: string): number | null {
  // Empty string is invalid
  if (value.trim() === '') {
    return null;
  }

  const num = Number(value);

  // Check if it's a valid number and non-negative
  if (isNaN(num) || num < 0) {
    return null;
  }

  return num;
}
