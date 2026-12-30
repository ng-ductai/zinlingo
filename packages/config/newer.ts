export function newer(candidate: unknown, installed: string) {
  if (
    typeof candidate !== 'string' ||
    !/^(0|[1-9]\d{0,7})(\.(0|[1-9]\d{0,7})){2}$/.test(candidate)
  )
    return false;
  return candidate.localeCompare(installed, 'en', { numeric: true }) > 0;
}
