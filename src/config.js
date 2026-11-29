// ---- Stride Run settings shared by every page (game, phone, coupon, staff) ----
// After setting up the free Supabase project (see README → "iWarehouse coupons"), paste its
// Project URL and the "anon public" key here and run `python3 build.py`.
// These two values are meant to be public: with row-level security the key can only call the
// coupon functions (and the optional world-board table). The coupon codes themselves stay in the database.
const SR_CONFIG = {
  supabaseUrl: '',
  supabaseKey: '',
  worldBoard: false,                 // true = also use this project for the 🌍 World leaderboard (needs the scores table)
  coupon: {
    enabled: true,                   // false hides gems' coupon reward (gems still give points)
    permit: '',                      // e.g. 'FTEB-123456 Series of 2026' → shows "Per DTI Fair Trade Permit No. …"
    promoPeriod: '',                 // e.g. 'December 1, 2026 to January 31, 2027'
    where: 'any iWarehouse store',
  },
};
