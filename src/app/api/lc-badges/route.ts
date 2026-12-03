import { connection } from "next/server";

const QUERY = `
  query userBadges($username: String!) {
    matchedUser(username: $username) {
      badges {
        id
        displayName
        icon
        medal {
          config {
            iconGif
            iconGifBackground
          }
        }
        creationDate
        category
      }
    }
  }
`;

export async function GET() {
  await connection();
  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "Referer": "https://leetcode.com/",
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username: "shikkoustic" },
      }),
    });

    if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);

    const json = await res.json();
    const badges: unknown[] = json?.data?.matchedUser?.badges ?? [];

    return Response.json(badges, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  } catch {
    // Return empty array on failure — UI falls back gracefully
    return Response.json([], {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  }
}
