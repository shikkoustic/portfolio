import { connection } from "next/server";

const HANDLE = "shikkoustic";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36",
};

export type ContestPoint = {
  rating: number;
  contest: string;
};

export type TopicStat = {
  name: string;
  count: number;
};

export type LiveBadge = {
  name: string;
  icon: string;
  category?: string;
  description?: string;
};

export type PlatformStats = {
  rating: number;
  currentRating?: number;
  solved: number;
  contests: number;
  rank?: string;
  stars?: number;
  division?: string;
  topPercentage?: number;
  streak?: number;
  totalActiveDays?: number;
  difficulty?: {
    easy: number;
    medium: number;
    hard: number;
  };
  history?: ContestPoint[];
  topics?: TopicStat[];
  badges?: LiveBadge[];
} | null;

export type CodolioSummary = {
  handle: string;
  profileUrl: string;
  totalQuestions: number;
  totalActiveDays: number;
  maxStreak: number;
  totalContests: number;
  gfgSolved: number;
};

function codechefStarCount(rating: number): number {
  if (rating >= 2500) return 7;
  if (rating >= 2200) return 6;
  if (rating >= 2000) return 5;
  if (rating >= 1800) return 4;
  if (rating >= 1600) return 3;
  if (rating >= 1400) return 2;
  return 1;
}

function codechefDivisionForRating(rating: number): string {
  if (rating >= 2000) return "Div 1";
  if (rating >= 1600) return "Div 2";
  if (rating >= 1400) return "Div 3";
  return "Div 4";
}

function toUtcDateKey(epochSeconds: number): string {
  return new Date(epochSeconds * 1000).toISOString().slice(0, 10);
}

function addCalendarTimestamps(
  target: Set<string>,
  calendar?: Record<string, number> | null,
) {
  if (!calendar) return;
  for (const [tsStr, count] of Object.entries(calendar)) {
    const ts = Number(tsStr);
    if (Number.isFinite(ts) && ts > 0 && Number(count) > 0) {
      target.add(toUtcDateKey(ts));
    }
  }
}

function computeMaxStreakFromDates(dateKeys: Set<string>): number {
  if (dateKeys.size === 0) return 0;
  const sortedMs = Array.from(dateKeys)
    .sort()
    .map((d) => Date.parse(`${d}T00:00:00Z`));
  let best = 1;
  let cur = 1;
  const ONE_DAY_MS = 86_400_000;
  for (let i = 1; i < sortedMs.length; i++) {
    if (sortedMs[i] - sortedMs[i - 1] === ONE_DAY_MS) {
      cur += 1;
      if (cur > best) best = cur;
    } else {
      cur = 1;
    }
  }
  return best;
}

async function fetchLeetCode(): Promise<{
  stats: PlatformStats;
  calendarDays: Set<string>;
}> {
  const calendarDays = new Set<string>();
  try {
    const query = `query u($u: String!) {
      matchedUser(username: $u) {
        submitStatsGlobal { acSubmissionNum { difficulty count } }
        userCalendar { totalActiveDays streak submissionCalendar }
      }
      userContestRanking(username: $u) {
        rating
        attendedContestsCount
        topPercentage
        badge { name }
      }
      userContestRankingHistory(username: $u) {
        attended
        rating
        contest { title }
      }
    }`;
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com/",
        ...BROWSER_HEADERS,
      },
      body: JSON.stringify({ query, variables: { u: HANDLE } }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    const acList: { difficulty: string; count: number }[] =
      json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum ?? [];
    const findDiff = (d: string) => acList.find((x) => x.difficulty === d)?.count ?? 0;

    const solved = findDiff("All");
    const currentRating = json?.data?.userContestRanking?.rating;
    const contests = json?.data?.userContestRanking?.attendedContestsCount;
    const topPercentage = json?.data?.userContestRanking?.topPercentage;
    const badgeRank = json?.data?.userContestRanking?.badge?.name;
    const streak = json?.data?.matchedUser?.userCalendar?.streak;
    const totalActiveDays = json?.data?.matchedUser?.userCalendar?.totalActiveDays;
    const subCalRaw = json?.data?.matchedUser?.userCalendar?.submissionCalendar;
    if (typeof subCalRaw === "string" && subCalRaw.trim()) {
      try {
        addCalendarTimestamps(calendarDays, JSON.parse(subCalRaw));
      } catch {
        // Ignore malformed calendar JSON
      }
    }

    const rawHistory: { attended: boolean; rating: number; contest?: { title?: string } }[] =
      json?.data?.userContestRankingHistory ?? [];
    const history: ContestPoint[] = rawHistory
      .filter((h) => h.attended && typeof h.rating === "number")
      .map((h) => ({
        rating: Math.round(h.rating),
        contest: h.contest?.title ?? "Contest",
      }));

    const peakFromHistory = history.reduce((m, p) => Math.max(m, p.rating), 0);
    const rating = Math.max(
      typeof currentRating === "number" ? Math.round(currentRating) : 0,
      peakFromHistory,
    );

    if (!solved || !rating) throw new Error("incomplete");
    return {
      calendarDays,
      stats: {
        rating,
        currentRating: typeof currentRating === "number" ? Math.round(currentRating) : undefined,
        solved,
        contests: contests ?? history.length,
        rank: badgeRank || (rating >= 2200 ? "Guardian" : rating >= 1850 ? "Knight" : undefined),
        topPercentage: typeof topPercentage === "number" ? Number(topPercentage.toFixed(2)) : undefined,
        streak: typeof streak === "number" ? streak : undefined,
        totalActiveDays: typeof totalActiveDays === "number" ? totalActiveDays : undefined,
        difficulty: {
          easy: findDiff("Easy"),
          medium: findDiff("Medium"),
          hard: findDiff("Hard"),
        },
        history,
      },
    };
  } catch {
    return { stats: null, calendarDays };
  }
}

type CodolioPlatformProfile = {
  platform?: string;
  userStats?: {
    stars?: number | null;
    currentRating?: number | null;
    maxRating?: number | null;
    rank?: string | null;
    maxRank?: string | null;
    contestBadgeName?: string | null;
  } | null;
  totalQuestionStats?: {
    totalQuestionCounts?: number | null;
  } | null;
  contestActivityStats?: {
    contestActivityList?: Array<{
      contestName?: string;
      rating?: number;
    }> | null;
  } | null;
  dailyActivityStatsResponse?: {
    maxStreak?: number | null;
    totalActiveDays?: number | null;
    submissionCalendar?: Record<string, number> | null;
  } | null;
  badgeStats?: {
    badgeList?: Array<{
      name?: string;
      displayName?: string;
      icon?: string;
    }> | null;
  } | null;
};

async function fetchCodolio() {
  const calendarDays = new Set<string>();
  let leetcodeFallback: PlatformStats = null;
  let codechefStats: PlatformStats = null;
  let codeforcesFallback: PlatformStats = null;
  let gfgSolved = 0;
  let reportedStreakMax = 0;

  try {
    const res = await fetch(`https://api.codolio.com/profile?userKey=${HANDLE}`, {
      cache: "no-store",
      headers: {
        ...BROWSER_HEADERS,
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    const list: CodolioPlatformProfile[] =
      json?.data?.platformProfiles?.platformProfiles ?? [];

    for (const item of list) {
      const platform = item.platform;
      const solved = item.totalQuestionStats?.totalQuestionCounts ?? 0;
      const contestsList = item.contestActivityStats?.contestActivityList ?? [];
      const cal = item.dailyActivityStatsResponse;
      addCalendarTimestamps(calendarDays, cal?.submissionCalendar);
      if (typeof cal?.maxStreak === "number" && cal.maxStreak > reportedStreakMax) {
        reportedStreakMax = cal.maxStreak;
      }

      if (platform === "codechef") {
        const current = item.userStats?.currentRating ?? 0;
        const maxR = item.userStats?.maxRating ?? 0;
        const rating = Math.max(current, maxR);
        const stars = item.userStats?.stars || codechefStarCount(rating);
        const badges: LiveBadge[] = (item.badgeStats?.badgeList ?? [])
          .filter((b) => b.name && b.icon)
          .map((b) => {
            const [titlePart, tierPart] = (b.name ?? "").split(" - ");
            return {
              name: titlePart?.trim() || (b.name ?? "Badge"),
              icon: b.icon ?? "",
              category: tierPart?.replace(" Badge", "").trim() || "Earned",
              description: b.displayName || "",
            };
          });
        if (rating && solved) {
          codechefStats = {
            rating,
            currentRating: current || undefined,
            solved,
            contests: contestsList.length,
            stars,
            rank: `${stars}★`,
            division: codechefDivisionForRating(rating),
            history: contestsList
              .filter((c) => typeof c.rating === "number")
              .map((c) => ({
                rating: Number(c.rating),
                contest: c.contestName ?? "CodeChef Contest",
              })),
            badges: badges.length > 0 ? badges : undefined,
          };
        }
      } else if (platform === "leetcode") {
        const rating = Math.max(
          item.userStats?.maxRating ?? 0,
          item.userStats?.currentRating ?? 0,
        );
        if (rating && solved) {
          leetcodeFallback = {
            rating,
            solved,
            contests: contestsList.length,
            rank: item.userStats?.contestBadgeName ?? "Knight",
            streak: cal?.maxStreak ?? undefined,
            totalActiveDays: cal?.totalActiveDays ?? undefined,
          };
        }
      } else if (platform === "codeforces") {
        const rating = Math.max(
          item.userStats?.maxRating ?? 0,
          item.userStats?.currentRating ?? 0,
        );
        if (rating && solved) {
          codeforcesFallback = {
            rating,
            solved,
            contests: contestsList.length,
            rank: item.userStats?.maxRank ?? item.userStats?.rank ?? "specialist",
          };
        }
      } else if (platform === "geeksforgeeks") {
        gfgSolved = solved;
      }
    }

    return {
      ok: true,
      calendarDays,
      reportedStreakMax,
      gfgSolved,
      codechefStats,
      leetcodeFallback,
      codeforcesFallback,
    };
  } catch {
    return {
      ok: false,
      calendarDays,
      reportedStreakMax,
      gfgSolved,
      codechefStats: null,
      leetcodeFallback: null,
      codeforcesFallback: null,
    };
  }
}

function normalizeYmd(raw: string): string | null {
  const parts = raw.split("-");
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (!y || !m || !d) return null;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

async function fetchCodeChefDirect(): Promise<{
  stats: PlatformStats;
  calendarDays: Set<string>;
}> {
  const calendarDays = new Set<string>();
  try {
    const res = await fetch(`https://www.codechef.com/users/${HANDLE}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
      headers: BROWSER_HEADERS,
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();

    const highestRating = Number(html.match(/Highest Rating\s*(\d+)/)?.[1]);
    const currentRating = Number(html.match(/class="rating-number">\s*(\d+)/)?.[1]);
    const rating = Math.max(highestRating || 0, currentRating || 0);
    const solved = Number(html.match(/Total Problems Solved:\s*(\d+)/)?.[1]);
    const contestsText = Number(html.match(/No\. of Contests Participated:\s*<b>(\d+)/)?.[1]);

    // Parse official star spans inside .rating-star header
    const starBlock = html.match(/class=["']rating-star["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "";
    const parsedStars = (starBlock.match(/&#9733;|★/g) ?? []).length;
    const stars = parsedStars || codechefStarCount(currentRating || rating);

    const divMatch = html.match(/\(?(Div\s*\d)\)?/i)?.[1]?.replace(/\s+/g, " ");
    const division = divMatch || codechefDivisionForRating(currentRating || rating);

    // Parse full rated contest history from embedded `all_rating = [...]`
    let history: ContestPoint[] = [];
    const allRatingMatch = html.match(/all_rating\s*=\s*(\[[\s\S]*?\]);/);
    if (allRatingMatch?.[1]) {
      try {
        const rawList = JSON.parse(allRatingMatch[1]) as Array<{
          rating?: string | number;
          name?: string;
        }>;
        history = rawList
          .filter((c) => Number(c.rating) > 0)
          .map((c) => ({
            rating: Number(c.rating),
            contest: c.name ?? "CodeChef Contest",
          }));
      } catch {
        // Ignore malformed all_rating JSON
      }
    }

    // Parse CodeChef heatmap submissions for accurate active days & streak
    const dailyMatch = html.match(/userDailySubmissionsStats\s*=\s*(\[[\s\S]*?\]);/);
    if (dailyMatch?.[1]) {
      try {
        const days = JSON.parse(dailyMatch[1]) as Array<{
          date?: string;
          value?: number;
        }>;
        for (const entry of days) {
          if (entry.date && Number(entry.value) > 0) {
            const key = normalizeYmd(entry.date);
            if (key) calendarDays.add(key);
          }
        }
      } catch {
        // Ignore malformed heatmap JSON
      }
    }

    // Parse official CodeChef badges directly from profile HTML
    const badges: LiveBadge[] = [];
    const badgeRegex =
      /<div class=['"]badge['"]>[\s\S]*?<img\s+src=['"]([^'"]+)['"][\s\S]*?<p class=['"]badge__title['"]>([^<]+)<\/p>\s*<p class=['"]badge__description['"]>([\s\S]*?)<\/p>/gi;
    for (const match of html.matchAll(badgeRegex)) {
      const icon = match[1]?.trim() ?? "";
      const fullTitle = match[2]?.trim() ?? "";
      const rawDesc = match[3]?.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() ?? "";
      const [titlePart, tierPart] = fullTitle.split(" - ");
      if (titlePart && icon) {
        badges.push({
          name: titlePart.trim(),
          icon,
          category: tierPart?.replace(" Badge", "").trim() || "Earned",
          description: rawDesc,
        });
      }
    }

    if (!rating || !solved) throw new Error("incomplete");
    const contests = history.length || contestsText || 0;

    return {
      calendarDays,
      stats: {
        rating,
        currentRating: currentRating || undefined,
        solved,
        contests,
        stars,
        rank: `${stars}★`,
        division,
        history: history.length > 0 ? history : undefined,
        badges: badges.length > 0 ? badges : undefined,
      },
    };
  } catch {
    return { stats: null, calendarDays };
  }
}

async function fetchCodeforces(): Promise<{
  stats: PlatformStats;
  calendarDays: Set<string>;
}> {
  const calendarDays = new Set<string>();
  try {
    const [infoRes, ratingRes, statusRes] = await Promise.all([
      fetch(`https://codeforces.com/api/user.info?handles=${HANDLE}`, { cache: "no-store" }),
      fetch(`https://codeforces.com/api/user.rating?handle=${HANDLE}`, { cache: "no-store" }),
      fetch(`https://codeforces.com/api/user.status?handle=${HANDLE}`, { cache: "no-store" }),
    ]);
    if (!infoRes.ok || !ratingRes.ok || !statusRes.ok) throw new Error("bad status");

    const info = await infoRes.json();
    const ratingHistory = await ratingRes.json();
    const status = await statusRes.json();

    const user = info?.result?.[0];
    const currentRating = user?.rating;
    const rating = Math.max(user?.maxRating ?? 0, user?.rating ?? 0);
    const rank = user?.maxRank ?? user?.rank;
    const rawRatings: { newRating: number; contestName: string }[] = ratingHistory?.result ?? [];
    const contests = rawRatings.length;
    const history: ContestPoint[] = rawRatings.map((r) => ({
      rating: r.newRating,
      contest: r.contestName,
    }));

    const solvedSet = new Set<string>();
    for (const s of status?.result ?? []) {
      if (typeof s.creationTimeSeconds === "number") {
        calendarDays.add(toUtcDateKey(s.creationTimeSeconds));
      }
      if (s.verdict === "OK") {
        solvedSet.add(`${s.problem?.contestId}-${s.problem?.index}`);
      }
    }
    if (!rating) throw new Error("incomplete");
    return {
      calendarDays,
      stats: {
        rating,
        currentRating,
        solved: solvedSet.size,
        contests,
        rank,
        history,
      },
    };
  } catch {
    return { stats: null, calendarDays };
  }
}

export async function GET() {
  await connection();
  const [codolioData, lcLive, ccLive, cfLive] = await Promise.all([
    fetchCodolio(),
    fetchLeetCode(),
    fetchCodeChefDirect(),
    fetchCodeforces(),
  ]);

  const leetcode = lcLive.stats ?? codolioData.leetcodeFallback;
  const primaryCc = ccLive.stats ?? codolioData.codechefStats;
  const codechef = primaryCc
    ? {
        ...primaryCc,
        badges:
          primaryCc.badges && primaryCc.badges.length > 0
            ? primaryCc.badges
            : codolioData.codechefStats?.badges,
      }
    : null;
  const codeforces = cfLive.stats ?? codolioData.codeforcesFallback;

  const mergedCalendar = new Set<string>([
    ...codolioData.calendarDays,
    ...lcLive.calendarDays,
    ...ccLive.calendarDays,
    ...cfLive.calendarDays,
  ]);
  const computedStreak = computeMaxStreakFromDates(mergedCalendar);
  const maxStreak = Math.max(
    computedStreak,
    codolioData.reportedStreakMax,
    leetcode?.streak ?? 0,
  );

  const gfgSolved = codolioData.gfgSolved;
  const totalQuestions =
    (leetcode?.solved ?? 0) +
    (codechef?.solved ?? 0) +
    (codeforces?.solved ?? 0) +
    gfgSolved;
  const totalContests =
    (leetcode?.contests ?? 0) +
    (codechef?.contests ?? 0) +
    (codeforces?.contests ?? 0);

  const codolio: CodolioSummary | null =
    codolioData.ok || totalQuestions > 0
      ? {
          handle: HANDLE,
          profileUrl: `https://codolio.com/profile/${HANDLE}`,
          totalQuestions,
          totalActiveDays: mergedCalendar.size || (leetcode?.totalActiveDays ?? 0),
          maxStreak,
          totalContests,
          gfgSolved,
        }
      : null;

  return Response.json(
    {
      leetcode,
      codechef,
      codeforces,
      codolio,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    },
  );
}
