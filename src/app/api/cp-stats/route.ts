const HANDLE = "shikkoustic";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36",
};

type PlatformStats = {
  rating: number;
  solved: number;
  contests: number;
  rank?: string;
} | null;

async function fetchLeetCode(): Promise<PlatformStats> {
  try {
    const query = `query u($u: String!) {
      matchedUser(username: $u) {
        submitStatsGlobal { acSubmissionNum { difficulty count } }
      }
      userContestRanking(username: $u) { rating attendedContestsCount }
    }`;
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com/", ...BROWSER_HEADERS },
      body: JSON.stringify({ query, variables: { u: HANDLE } }),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    const solved = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum?.find(
      (d: { difficulty: string }) => d.difficulty === "All",
    )?.count;
    const rating = json?.data?.userContestRanking?.rating;
    const contests = json?.data?.userContestRanking?.attendedContestsCount;
    if (!solved || !rating) throw new Error("incomplete");
    return { rating: Math.round(rating), solved, contests: contests ?? 0 };
  } catch {
    return null;
  }
}

async function fetchCodeChef(): Promise<PlatformStats> {
  try {
    const res = await fetch(`https://www.codechef.com/users/${HANDLE}`, {
      headers: BROWSER_HEADERS,
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();

    const rating = Number(html.match(/class="rating-number">\s*(\d+)/)?.[1]);
    const solved = Number(html.match(/Total Problems Solved:\s*(\d+)/)?.[1]);
    const contests = Number(html.match(/No\. of Contests Participated:\s*<b>(\d+)/)?.[1]);
    const stars = (html.match(/rating-star">[\s\S]{0,400}?(?=<\/div>)/)?.[0]?.match(/&#9733;/g) ?? []).length;

    if (!rating || !solved) throw new Error("incomplete");
    return { rating, solved, contests: contests || 0, rank: stars ? `${stars}★` : undefined };
  } catch {
    return null;
  }
}

async function fetchCodeforces(): Promise<PlatformStats> {
  try {
    const [infoRes, ratingRes, statusRes] = await Promise.all([
      fetch(`https://codeforces.com/api/user.info?handles=${HANDLE}`, { next: { revalidate: 3600 } }),
      fetch(`https://codeforces.com/api/user.rating?handle=${HANDLE}`, { next: { revalidate: 3600 } }),
      fetch(`https://codeforces.com/api/user.status?handle=${HANDLE}`, { next: { revalidate: 3600 } }),
    ]);
    if (!infoRes.ok || !ratingRes.ok || !statusRes.ok) throw new Error("bad status");

    const info = await infoRes.json();
    const ratingHistory = await ratingRes.json();
    const status = await statusRes.json();

    const rating = info?.result?.[0]?.rating;
    const rank = info?.result?.[0]?.rank;
    const contests = ratingHistory?.result?.length ?? 0;

    const solvedSet = new Set<string>();
    for (const s of status?.result ?? []) {
      if (s.verdict === "OK") {
        solvedSet.add(`${s.problem?.contestId}-${s.problem?.index}`);
      }
    }
    if (!rating) throw new Error("incomplete");
    return { rating, solved: solvedSet.size, contests, rank };
  } catch {
    return null;
  }
}

export async function GET() {
  const [leetcode, codechef, codeforces] = await Promise.all([
    fetchLeetCode(),
    fetchCodeChef(),
    fetchCodeforces(),
  ]);

  return Response.json({ leetcode, codechef, codeforces });
}
