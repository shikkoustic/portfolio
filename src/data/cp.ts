export type CPBadgeItem = {
  name: string;
  icon: string;
  category?: string;
  description?: string;
};

export type TierProgress = {
  currentFloor: number;
  nextLabel: string;
  nextTarget: number;
};

export type CPPlatform = {
  name: string;
  code: string;
  handle: string;
  rank: string;
  rating: number;
  ratingLabel: string;
  /** Last-known-good snapshot — the live /api/cp-stats fetch overrides these when it succeeds. */
  solved: number;
  contests: number;
  accent: string;
  accentSoft: string;
  href: string;
  tier: TierProgress;
  featuredBadge: CPBadgeItem;
  badges: CPBadgeItem[];
};

export const cpPlatforms: CPPlatform[] = [
  {
    name: "LeetCode",
    code: "JUDGE · 01",
    handle: "shikkoustic",
    rank: "Knight",
    rating: 1981,
    ratingLabel: "peak contest rating",
    solved: 762,
    contests: 16,
    accent: "#D97706",
    accentSoft: "#FEF3C7",
    href: "https://leetcode.com/u/shikkoustic/",
    tier: {
      currentFloor: 1850,
      nextLabel: "Guardian",
      nextTarget: 2200,
    },
    featuredBadge: {
      // Static frame, not the animated medal gif — the gifs spin at
      // different speeds per badge and look broken sitting side by side.
      name: "Knight",
      icon: "https://leetcode.com/static/images/badges/knight.png",
      category: "Contest",
      description: "Top 2.95% globally",
    },
    badges: [
      {
        name: "Knight",
        icon: "https://leetcode.com/static/images/badges/knight.png",
        category: "Contest",
        description: "Contest Rating 1981",
      },
      {
        name: "365 Days",
        icon: "https://assets.leetcode.com/static_assets/marketing/lg365.png",
        category: "Streak",
        description: "365 Days Streak",
      },
      {
        name: "Annual 2026",
        icon: "https://assets.leetcode.com/static_assets/others/2026_1080_1080.png",
        category: "Annual",
        description: "Annual Badge 2026",
      },
      {
        name: "200 Days",
        icon: "https://assets.leetcode.com/static_assets/others/200_1080_1080.png",
        category: "Streak",
        description: "200 Days Badge",
      },
      {
        name: "100 Days",
        icon: "https://assets.leetcode.com/static_assets/others/100_1080_1080.png",
        category: "Streak",
        description: "100 Days Badge",
      },
      {
        name: "50 Days 2026",
        icon: "https://assets.leetcode.com/static_assets/others/50_1080_1080.png",
        category: "Streak",
        description: "50 Days Badge 2026",
      },
      {
        name: "50 Days 2025",
        icon: "https://assets.leetcode.com/static_assets/others/lg2550.png",
        category: "Streak",
        description: "50 Days Badge 2025",
      },
      {
        name: "Nov Challenge",
        icon: "https://leetcode.com/static/images/badges/dcc-2026-11.png",
        category: "Monthly",
        description: "Nov LeetCoding Challenge",
      },
      {
        name: "Oct Challenge",
        icon: "https://leetcode.com/static/images/badges/dcc-2026-10.png",
        category: "Monthly",
        description: "Oct LeetCoding Challenge",
      },
      {
        name: "Sep Challenge",
        icon: "https://leetcode.com/static/images/badges/dcc-2026-9.png",
        category: "Monthly",
        description: "Sep LeetCoding Challenge",
      },
    ],
  },
  {
    name: "CodeChef",
    code: "JUDGE · 02",
    handle: "shikkoustic",
    rank: "4★",
    rating: 1807,
    ratingLabel: "highest rating",
    solved: 185,
    contests: 15,
    accent: "#4F46E5",
    accentSoft: "#E0E7FF",
    href: "https://www.codechef.com/users/shikkoustic",
    tier: {
      currentFloor: 1800,
      nextLabel: "5★ Tier",
      nextTarget: 2000,
    },
    featuredBadge: {
      name: "4 Star",
      icon: "https://cdn.codechef.com/images/badges/contest/bronze.svg",
      category: "Division 2",
      description: "Division 2 Coder",
    },
    badges: [
      {
        name: "Contest Contender",
        icon: "https://cdn.codechef.com/images/badges/contest/bronze.svg",
        category: "Bronze",
        description: "5+ Rated Contests",
      },
      {
        name: "Problem Solver",
        icon: "https://cdn.codechef.com/images/badges/problem/bronze.svg",
        category: "Bronze",
        description: "50+ Problems",
      },
      {
        name: "Daily Streak",
        icon: "https://cdn.codechef.com/images/badges/streak/bronze.svg",
        category: "Bronze",
        description: "5+ Days Streak",
      },
    ],
  },
  {
    name: "Codeforces",
    code: "JUDGE · 03",
    handle: "shikkoustic",
    rank: "Specialist",
    rating: 1457,
    ratingLabel: "max rating",
    solved: 185,
    contests: 12,
    accent: "#0284C7",
    accentSoft: "#E0F2FE",
    href: "https://codeforces.com/profile/shikkoustic",
    tier: {
      currentFloor: 1400,
      nextLabel: "Expert",
      nextTarget: 1600,
    },
    featuredBadge: {
      name: "Specialist",
      icon: "https://userpic.codeforces.org/5801165/avatar/7895c879656d7f15.jpg",
      category: "Cyan",
      description: "Specialist Rank",
    },
    badges: [
      {
        name: "Specialist",
        icon: "",
        category: "Rank",
        description: "Rating 1457 (Cyan)",
      },
      {
        name: "Contests",
        icon: "",
        category: "Activity",
        description: "12 Rated Rounds",
      },
      {
        name: "Rating Climb",
        icon: "",
        category: "Trajectory",
        description: "+1096 ELO in 12 rounds",
      },
    ],
  },
];

export const dsaTelemetryFallback = {
  topPercentage: 2.95,
  streak: 137,
  totalActiveDays: 407,
  gfgSolved: 36,
  codolioUrl: "https://codolio.com/profile/shikkoustic",
  difficulty: {
    easy: 287,
    medium: 405,
    hard: 70,
  },
  lcHistory: [
    { rating: 1529, contest: "Weekly Contest 494" },
    { rating: 1465, contest: "Biweekly Contest 179" },
    { rating: 1470, contest: "Weekly Contest 495" },
    { rating: 1459, contest: "Biweekly Contest 182" },
    { rating: 1522, contest: "Biweekly Contest 185" },
    { rating: 1544, contest: "Weekly Contest 507" },
    { rating: 1596, contest: "Biweekly Contest 186" },
    { rating: 1639, contest: "Biweekly Contest 187" },
    { rating: 1679, contest: "Biweekly Contest 191" },
    { rating: 1737, contest: "Biweekly Contest 192" },
    { rating: 1773, contest: "Weekly Contest 522" },
    { rating: 1809, contest: "Biweekly Contest 193" },
    { rating: 1847, contest: "Weekly Contest 524" },
    { rating: 1917, contest: "Biweekly Contest 194" },
    { rating: 1959, contest: "Weekly Contest 527" },
    { rating: 1981, contest: "Biweekly Contest 196" },
  ],
  cfHistory: [
    { rating: 361, contest: "Codeforces Round 1093 (Div. 2)" },
    { rating: 659, contest: "Codeforces Round 1096 (Div. 3)" },
    { rating: 955, contest: "Codeforces Round 1097 (Div. 2)" },
    { rating: 1016, contest: "Codeforces Round 1101 (Div. 2)" },
    { rating: 1069, contest: "Codeforces Round 1102 (Div. 2)" },
    { rating: 1161, contest: "Educational CF Round 191 (Div. 2)" },
    { rating: 1157, contest: "Codeforces Round 1103 (Div. 3)" },
    { rating: 1240, contest: "Order Capital Round 2 (Div. 1+2)" },
    { rating: 1325, contest: "Codeforces Round 1125 (Div. 3)" },
    { rating: 1283, contest: "Educational CF Round 196 (Div. 2)" },
    { rating: 1354, contest: "Codeforces Round 1133 (Div. 2)" },
    { rating: 1457, contest: "Codeforces Round 1134 (Div. 4)" },
  ],
  topics: [
    { name: "Array", count: 443 },
    { name: "String", count: 174 },
    { name: "Math", count: 148 },
    { name: "Hash Table", count: 148 },
    { name: "Sorting", count: 111 },
    { name: "Dynamic Programming", count: 104 },
    { name: "Greedy", count: 90 },
    { name: "Two Pointers", count: 78 },
    { name: "Binary Search", count: 68 },
    { name: "Sliding Window", count: 53 },
  ],
};
