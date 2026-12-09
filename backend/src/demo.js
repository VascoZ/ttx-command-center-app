// Akun demo bawaan (dibuat seed bila SEED_DEMO=true). Dipakai seed, pemeriksaan keamanan,
// dan reset latihan demo agar daftar ini hanya ada di satu tempat.
const DEMO_USERS = [
  ['fasilitator@ttx.local', 'Fasilitator Demo', 'facilitator', null, null],
  ['evaluator@ttx.local', 'Evaluator Demo', 'evaluator', null, null],
  ['sekda@ttx.local', 'Budi Santoso (Sekda)', 'player', 'leader', 'Pemkab Sukamaju'],
  ['kominfo@ttx.local', 'Sari Wulandari (Kadis Kominfo)', 'player', 'it_head', 'Pemkab Sukamaju'],
  ['csirt@ttx.local', 'Andi Pratama (CSIRT)', 'player', 'tech', 'Pemkab Sukamaju'],
  ['humas@ttx.local', 'Rina Anggraini (Humas)', 'player', 'comms', 'Pemkab Sukamaju'],
  ['hukum@ttx.local', 'Dodi Hermawan (Hukum)', 'player', 'legal', 'Pemkab Sukamaju'],
  ['dukcapil@ttx.local', 'Maya Lestari (Dukcapil)', 'player', 'ops', 'Pemkab Sukamaju'],
];
const DEMO_EMAILS = DEMO_USERS.map((u) => u[0]);

module.exports = { DEMO_USERS, DEMO_EMAILS };
