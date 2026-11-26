export type CPBadgeItem = {
  name: string;
  icon: string;
  category?: string;
  description?: string;
};

export type CPPlatform = {
  name: string;
  handle: string;
  rank: string;
  rating: number;
  ratingLabel: string;
  /** Last-known-good snapshot — the live /api/cp-stats fetch overrides these when it succeeds. */
  solved: number;
  contests: number;
  accent: string;
  href: string;
  featuredBadge: CPBadgeItem;
  badges: CPBadgeItem[];
};

export const cpPlatforms: CPPlatform[] = [
  {
    name: "LeetCode",
    handle: "shikkoustic",
    rank: "Knight",
    rating: 1981,
    ratingLabel: "peak contest rating",
    solved: 756,
    contests: 16,
    accent: "#D98A32",
    href: "https://leetcode.com/u/shikkoustic/",
    featuredBadge: {
      // Static frame, not the animated medal gif — the gifs spin at
      // different speeds per badge and look broken sitting side by side.
      name: "Knight",
      icon: "https://leetcode.com/static/images/badges/knight.png",
      category: "Contest",
      description: "Top 3.31% globally",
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
        name: "50 Days",
        icon: "https://assets.leetcode.com/static_assets/others/50_1080_1080.png",
        category: "Streak",
        description: "50 Days Badge",
      },
    ],
  },
  {
    name: "CodeChef",
    handle: "shikkoustic",
    rank: "3★",
    rating: 1771,
    ratingLabel: "highest rating",
    solved: 177,
    contests: 14,
    accent: "#7B5CE0",
    href: "https://www.codechef.com/users/shikkoustic",
    featuredBadge: {
      name: "3 Star",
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
    handle: "shikkoustic",
    rank: "Specialist",
    rating: 1457,
    ratingLabel: "max rating",
    solved: 185,
    contests: 12,
    accent: "#2F8F62",
    href: "https://codeforces.com/profile/shikkoustic",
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
        description: "10+ Rated Rounds",
      },
      {
        name: "Global Rank",
        icon: "",
        category: "Active",
        description: "Top Tier Collegiate",
      },
    ],
  },
];
