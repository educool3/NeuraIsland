// Offline classroom access gate, not server-side authentication.
// Digests avoid storing plaintext passwords, but the downloadable game can be modified.
// The live account list is accounts.json, managed from the admin/ page. This built-in
// list is only the fallback for when that file cannot be read (e.g. opened by double-click).
const FALLBACK_ACCOUNTS = Object.freeze({
  "user01": "21ea9a7654f837ce6280701162d933e6fb4176c8ca9838063c5f2a9c3a8b69db",
  "user02": "81185b62e5941a7ef45a35efa35e53f4f89ca3e1c57ce00ad3ef92c8a69816cd",
  "user03": "3988e03633095cad921bcf0ab1b1d668de9b8cb0029e37abb44d88a5e6becc39",
  "user04": "b4d695a28f415a742fbf98da853d241b1a901d453ff0e922374ff171c0a26bee",
  "user05": "ef386db61899a9d390fc9afefb9a4a8027acf37d4b3313442cb137afe8978491",
  "user06": "46cec5eef3911750823d11e58a401c2c8467fa0ed0cbb682f8e6dbf9b0c8dd33",
  "user07": "8e76129fee3f73193ce987083f170801c08130c060a4fcd94134a610408db2b5",
  "user08": "9c2c2181b6ddc16c6ad6ac44e6d1d53e80bf73dde1843c398ea819d39d9db568",
  "user09": "6acaa4f7fe319446816957737c418241fc2bc58475feddc264d27bf96175bf25",
  "user10": "b0bb9b17ace86528bfe343038fc93713fb0f2d89a5be0a2f5e934d854c6fdc9c",
  "user11": "f477c7fc64ea0ba106e3e644a9c2f210af1c1c5a5ff315c6e203aab2fad0ed83",
  "user12": "11df1fb74225d190c2e4f3647ee38bee7015d65c4d934a4ca687ccdfaac5016f",
  "user13": "19c187de2088260fab0b2c980cf579fe780d7bffb3577cbcfae8a65d565f012a",
  "user14": "5b3be13341a4def3ca2f5689d0dd6e0a92e23de258f3cb3c2bb9d431f2662e3a",
  "user15": "4431ff8121363411f8313e39e433cc9069ca7ba73cdef852db29936c8bf3afe5",
  "user16": "24b461d6ceee1bd22ce45f8c7183aba3e7caa89776202255c8ad1531a47ff5b3",
  "user17": "f139a6bcdfcb64c3a5b9e52145f21bc14172375d2a6c106eee1fddc1bd63ca61",
  "user18": "ea6a29563fc8462517a8e36f7088bd879ff19953fb5c4c9673003329142f9d1d",
  "user19": "e6e043273c2ad5f24f05678170426f2504ee45dcbe43b9a319b420e93b482ebe",
  "user20": "7295fabefd90156c5f97bae11b41b0de61106e02e5a31a42275f029e5035771c",
  "user21": "df7a26673625e7a33a785f81b92b6e19c58261d4505596d09fbeb37f4601e4f0",
  "user22": "fc08c9016fde03136708ee09cefbf9a95a798636ab1cd3ad8d48d6d5ab68f26f",
  "user23": "1a4be957597d1316616f6dc9a6e97f50c3c338a86b5c1a134d8fff47847e947b",
  "user24": "437f4994796ee76e49711d671c1dc82c7014c86ff78f571824ea574c0209c3cf",
  "user25": "038cd78d852e354b4d713f170084f936f916a9a48eca256a3213866fe88e4198",
  "user26": "e51315f8db263f94af67906923606e599a92ece24fd174e9ea64523144c133a9",
  "user27": "561917d75dc975ac43122a84b9df12b80b73509255447b8c429e4b4c2a3376a9",
  "user28": "2b4c48a3bb6868c4cf633d40f19be36f1e7c74550f49f97a450e46888cedb008",
  "user29": "70917f5d0d201e49395ffbaf906401fca3378f4a4798b360089613aa1d2b1096",
  "user30": "1ad34784e8d142f0f9f49f62f7be038c4aef56a0a881be357722d0c5733cebbd",
  "cd01": "6e96da6af4951e33a04766fc92f0274c187da0209d9cb4eaa1f932e4b68c00f5",
  "cd02": "4c9903ef011e5d89b37c2bc0659eafd0fd56a06ac02d5a78a53e0c0cd6293f98",
  "cd03": "70f357a48fc9c353333fa583e7c716132ef32a7c5ff7ec862d06a67b4528e914",
  "cd04": "168c80dabc3a2412704364ad0fe9cc4ee96236fd4b7d3832e5e3e96088156096",
  "cd05": "23cef76f14dd9a457b57b691b7d479b692058a6881b930ad4999a5fe239764ac"
});
const SESSION_KEY = 'educool3-neura-island-user-v1';
let currentUser = null;
// username -> { hash, reset? }, same shape as accounts.json.
let accounts = Object.fromEntries(Object.entries(FALLBACK_ACCOUNTS).map(([user, hash]) => [user, { hash }]));
const isAccount = (user) => Object.prototype.hasOwnProperty.call(accounts, user);

// Read on every start, so deletions and resets made in admin reach every device.
export async function loadAccounts() {
  try {
    const response = await fetch('accounts.json?t=' + Date.now(), { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (data && data.users) accounts = data.users;
  } catch {
    // Offline or opened from a file: keep the built-in list.
  }
}

export function getUser() {
  return currentUser;
}

// Marker of the latest progress reset requested from admin for the current user ('' if none).
export function getResetMarker() {
  return (currentUser && accounts[currentUser] && accounts[currentUser].reset) || '';
}

export function restoreSession() {
  try {
    const user = sessionStorage.getItem(SESSION_KEY);
    currentUser = isAccount(user) ? user : null;
  } catch {
    currentUser = null;
  }
  return currentUser;
}

export async function login(username, password) {
  const user = username.trim().toLowerCase();
  if (!isAccount(user)) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user + ':' + password));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  if (hex !== accounts[user].hash) return false;
  currentUser = user;
  try {
    sessionStorage.setItem(SESSION_KEY, user);
  } catch {
    // With storage blocked, login works until the page is reloaded.
  }
  return true;
}

export function logout() {
  currentUser = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage may be blocked.
  }
}
