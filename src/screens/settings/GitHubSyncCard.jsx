import React, { useState } from "react";
import { GitHubError, githubError, githubHeaders } from "../../sync/github.js";

export function GitHubSyncCard({
  sync,
  saveSync,
  syncState,
  runSync,
  notify,
  isDemo,
}) {
  let [o, u] = useState({
    repo: sync.repo,
    branch: sync.branch,
    path: sync.path,
    token: sync.token,
  });
  let [i, r] = useState(null);
  let [f, h] = useState(false);
  let c = {
    repo: o.repo.trim(),
    branch: o.branch.trim() || "main",
    path: o.path.trim().replace(/^\/+/, ""),
    token: o.token.trim(),
  };
  let p = /^[\w.-]+\/[\w.-]+$/.test(c.repo) && c.path && c.token;
  let C =
    c.repo !== sync.repo ||
    c.branch !== sync.branch ||
    c.path !== sync.path ||
    c.token !== sync.token;
  let k = async () => {
    if (!p) {
      notify("Enter the repository as owner/name, a file path, and a token.");
      return;
    }
    await saveSync(c);
    notify("Saved.");
  };
  let v = async () => {
    if (!p) {
      notify("Enter the repository as owner/name, a file path, and a token.");
      return;
    }
    h(true);
    r(null);
    try {
      let b = await fetch(`https://api.github.com/repos/${c.repo}`, {
        headers: githubHeaders(c),
        cache: "no-store",
      });
      if (!b.ok) {
        throw await githubError(b);
      }
      let L = await b.json();
      let U = !L.permissions || L.permissions.push !== false;
      r({
        ok: U,
        isPublic: !L.private,
        text: U
          ? `Connected to ${c.repo} (${L.private ? "private" : "public"}).`
          : "Connected, but this token can only read. It needs Contents: Read and write.",
      });
    } catch (b) {
      r({
        ok: false,
        text:
          b instanceof GitHubError
            ? b.message
            : "Couldn't reach GitHub. Check your connection.",
      });
    }
    h(false);
  };
  let N = async () => {
    if (C) {
      await saveSync(c);
    }
    h(true);
    let b = await runSync(true);
    h(false);
    notify(b.ok ? "Synced." : b.msg);
  };
  let S = async () => {
    await saveSync({
      token: "",
      auto: false,
      lastAt: "",
      lastHash: "",
    });
    u({
      ...o,
      token: "",
    });
    notify("Token removed. Sync is off.");
  };
  let w =
    !sync.repo || !sync.token
      ? "Not set up yet."
      : syncState.state === "syncing"
        ? "Syncing..."
        : syncState.state === "error"
          ? `Couldn't sync: ${syncState.msg} Your data is safe on this device.`
          : syncState.state === "offline"
            ? "Waiting for a connection."
            : syncState.at || sync.lastAt
              ? `Last synced ${new Date(
                  syncState.at || sync.lastAt,
                ).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}.`
              : "Ready to sync.";
  return (
    <React.Fragment>
      <section className="card">
        <h2 className="disp">Connection</h2>
        <p className="muted small">
          Save your data to a GitHub repository so it is backed up and shared
          across your devices. Every user syncs to this same repository, each in
          their own file, so switching users never changes these settings. Use a
          private repository and a fine-grained token with Contents: Read and
          write for that repository only.
        </p>
        <label className="field">
          Repository (owner/name)
          <input
            className="inp"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={o.repo}
            onChange={(b) =>
              u({
                ...o,
                repo: b.target.value,
              })
            }
            placeholder="yourname/liftlog-data"
          />
        </label>
        <div className="exgrid">
          <label className="field">
            Branch
            <input
              className="inp"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={o.branch}
              onChange={(b) =>
                u({
                  ...o,
                  branch: b.target.value,
                })
              }
            />
          </label>
          <label className="field">
            File path
            <input
              className="inp"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={o.path}
              onChange={(b) =>
                u({
                  ...o,
                  path: b.target.value,
                })
              }
            />
          </label>
        </div>
        <label className="field">
          Access token
          <input
            className="inp"
            type="password"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={o.token}
            onChange={(b) =>
              u({
                ...o,
                token: b.target.value,
              })
            }
          />
        </label>
        <div className="row">
          <button className="btn sm" onClick={k} disabled={!C}>
            Save settings
          </button>
          <button className="btn sm ghost" onClick={v} disabled={f}>
            Test connection
          </button>
        </div>
        {i && (
          <p
            className={"small strong " + (i.ok ? "ok-note" : "bad-note")}
            role="status"
          >
            {i.text}
          </p>
        )}
        {i && i.isPublic && (
          <div className="notice warn" role="alert">
            <p className="small">
              This repository is public, so anyone can read your workout data.
              Use a private repository instead.
            </p>
          </div>
        )}
      </section>
      <section className="card">
        <h2 className="disp">Sync</h2>
        {isDemo && (
          <p className="small strong">
            The Demo profile stays on this device and isn't synced. Switch to
            your own profile in Users to sync it.
          </p>
        )}
        <p className="small" role="status">
          {w}
        </p>
        <label className="chk small">
          <input
            type="checkbox"
            checked={!!sync.auto}
            onChange={() =>
              saveSync({
                auto: !sync.auto,
              })
            }
            disabled={!sync.repo || !sync.token}
          />
          Sync automatically after changes
        </label>
        <p className="muted small">
          Changes save to GitHub a few seconds after you make them, and changes
          from your other devices are merged in so nothing is lost. A workout in
          progress stays on your phone until you finish it.
        </p>
        <div className="row">
          <button className="btn sm" onClick={N} disabled={f || !p}>
            Sync now
          </button>
          <button
            className="btn sm ghost danger"
            onClick={S}
            disabled={!sync.token}
          >
            Remove token and turn off
          </button>
        </div>
      </section>
      <section className="card">
        <details className="setup-help">
          <summary className="strong">How to set up GitHub Sync</summary>
          <ol className="small setup-steps">
            <li>
              <span className="strong">Make a private repository.</span> On
              GitHub, choose New repository, name it (for example liftlog-data),
              set it to <span className="strong">Private</span>, tick Add a
              README file, and create it.
            </li>
            <li>
              <span className="strong">Create a token.</span> In GitHub, open
              Settings → Developer settings → Personal access tokens →
              Fine-grained tokens → Generate new token. Give it a name and an
              expiration date.
            </li>
            <li>
              <span className="strong">Limit it to that repository.</span> Under
              Repository access, choose Only select repositories and pick your
              new repository. Under Repository permissions, set Contents to{" "}
              <span className="strong">Read and write</span>. Generate the token
              and copy it. GitHub only shows it once.
            </li>
            <li>
              <span className="strong">Connect LiftLog.</span> Above, enter the
              repository as yourname/liftlog-data, leave Branch as main and File
              path as it is, and paste the token. Tap Save settings, then Test
              connection.
            </li>
            <li>
              <span className="strong">Sync.</span> Turn on Sync automatically
              after changes, or tap Sync now. Do the same on your other devices
              with the same repository to share your data.
            </li>
          </ol>
          <p className="muted small">
            The token is saved only on this device. When it expires, create a
            new one and paste it here.
          </p>
        </details>
      </section>
    </React.Fragment>
  );
}
