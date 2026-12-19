/** 브라우저마다 한 번 만들어 두는 임의 번호 (로그인 없이 쓰는 운세·투표용). 브라우저에서만 불러요. */
export function getDeviceSeed() {
  const key = "mungchi-device";
  let seed = localStorage.getItem(key);
  if (!seed || !/^[0-9a-f-]{36}$/.test(seed)) {
    seed = crypto.randomUUID();
    localStorage.setItem(key, seed);
  }
  return seed;
}
