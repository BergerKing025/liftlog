import { nowISO } from "../lib/format.js";
import { fromBase64, syncableState, toBase64 } from "./sync.js";

export const GitHubError = class extends Error {
  constructor(s, n) {
    super(s);
    this.status = n;
  }
};

const githubContentsUrl = (t, s = "") =>
  `https://api.github.com/repos/${t.repo}/contents/${t.path.split("/").map(encodeURIComponent).join("/")}${s}`;

export const githubHeaders = (t) => ({
  Authorization: `Bearer ${t.token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
});

export async function githubError(t) {
  let s = "";
  try {
    s = (await t.json()).message || "";
  } catch {}
  return t.status === 401
    ? new GitHubError(
        "GitHub rejected the token. Check it in GitHub Sync.",
        401,
      )
    : t.status === 403
      ? new GitHubError(
          /rate limit/i.test(s)
            ? "GitHub rate limit reached. Try again later."
            : "The token can't write to this repository.",
          403,
        )
      : t.status === 404
        ? new GitHubError(
            "Repository or branch not found. Check the name and the token's access.",
            404,
          )
        : t.status === 409 || t.status === 422
          ? new GitHubError("The file changed on GitHub.", t.status)
          : new GitHubError(s || `GitHub error ${t.status}`, t.status);
}

export async function githubRead(t, s) {
  let n = await fetch(
    githubContentsUrl(t, `?ref=${encodeURIComponent(t.branch)}`),
    {
      headers: githubHeaders(t),
      cache: "no-store",
    },
  );
  if (n.status === 404) {
    let u = await fetch(`https://api.github.com/repos/${t.repo}`, {
      headers: githubHeaders(t),
      cache: "no-store",
    });
    if (u.ok) {
      return null;
    }
    throw await githubError(u);
  }
  if (!n.ok) {
    throw await githubError(n);
  }
  let a = await n.json();
  if (!a.content) {
    throw new GitHubError("The file on GitHub is too large to read.", 0);
  }
  let l = JSON.parse(fromBase64(a.content));
  let o = l.state || l;
  if (s === "users") {
    if (!l || !Array.isArray(l.users)) {
      throw new GitHubError(
        "The users file on GitHub isn't a LiftLog file.",
        0,
      );
    }
    return {
      sha: a.sha,
      users: l.users,
    };
  }
  if (!o || !Array.isArray(o.log)) {
    throw new GitHubError("The file on GitHub isn't a LiftLog file.", 0);
  }
  return {
    sha: a.sha,
    state: o,
  };
}

export async function githubWriteState(t, s, n) {
  let a = {
    ...syncableState(s),
    updatedAt: s.updatedAt || nowISO(),
    settings: s.settings,
  };
  let l = {
    message: `LiftLog sync ${nowISO()}`,
    content: toBase64(
      JSON.stringify({
        app: "LiftLog",
        v: 2,
        saved: nowISO(),
        state: a,
      }),
    ),
    branch: t.branch,
  };
  if (n) {
    l.sha = n;
  }
  let o = await fetch(githubContentsUrl(t), {
    method: "PUT",
    headers: {
      ...githubHeaders(t),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(l),
  });
  if (!o.ok) {
    throw await githubError(o);
  }
  let u = await o.json();
  return u.content && u.content.sha;
}

export async function githubDelete(t, s) {
  let n = {
    message: `LiftLog delete ${nowISO()}`,
    sha: s,
    branch: t.branch,
  };
  let a = await fetch(githubContentsUrl(t), {
    method: "DELETE",
    headers: {
      ...githubHeaders(t),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(n),
  });
  if (!a.ok && a.status !== 404) {
    throw await githubError(a);
  }
}

export async function githubWriteUsers(t, s, n) {
  let a = {
    message: `LiftLog users ${nowISO()}`,
    content: toBase64(
      JSON.stringify({
        app: "LiftLog",
        kind: "users",
        v: 1,
        saved: nowISO(),
        users: s,
      }),
    ),
    branch: t.branch,
  };
  if (n) {
    a.sha = n;
  }
  let l = await fetch(githubContentsUrl(t), {
    method: "PUT",
    headers: {
      ...githubHeaders(t),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(a),
  });
  if (!l.ok) {
    throw await githubError(l);
  }
}

// Files in a folder: [{ name, path, sha }], [] if the folder isn't there,
// or null when it matches `etag`. The new ETag is on the array.
export async function githubList(t, etag) {
  let h = githubHeaders(t);
  if (etag) h["If-None-Match"] = etag;
  let n = await fetch(
    githubContentsUrl(t, `?ref=${encodeURIComponent(t.branch)}`),
    {
      headers: h,
      cache: "no-store",
    },
  );
  if (n.status === 304) return null;
  if (n.status === 404) return [];
  if (!n.ok) throw await githubError(n);
  let a = await n.json();
  let list = Array.isArray(a)
    ? a
        .filter((f) => f.type === "file")
        .map((f) => ({ name: f.name, path: f.path, sha: f.sha }))
    : [];
  list.etag = n.headers.get("ETag") || "";
  return list;
}

export async function githubReadText(t) {
  let n = await fetch(
    githubContentsUrl(t, `?ref=${encodeURIComponent(t.branch)}`),
    {
      headers: githubHeaders(t),
      cache: "no-store",
    },
  );
  if (n.status === 404) return null;
  if (!n.ok) throw await githubError(n);
  let a = await n.json();
  return a.content ? fromBase64(a.content) : "";
}

// Write a text file. `sha` is the current file's sha, or empty for a new
// file. Returns the new sha.
export async function githubWriteText(t, text, sha, message) {
  let body = {
    message: message || `LiftLog ${nowISO()}`,
    content: toBase64(text),
    branch: t.branch,
  };
  if (sha) body.sha = sha;
  let r = await fetch(githubContentsUrl(t), {
    method: "PUT",
    headers: { ...githubHeaders(t), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw await githubError(r);
  let u = await r.json();
  return u.content && u.content.sha;
}
