import { useEffect, useState } from "react";
import { useSite } from "../lib/site";

const TOKEN_KEY = "ops-token";
const OPS_PASSWORD = "akshatshruti";

const emptyUpdate = {
  dateEn: "",
  dateHi: "",
  categoryEn: "",
  categoryHi: "",
  titleEn: "",
  titleHi: "",
  detailEn: "",
  detailHi: "",
  actionEn: "",
  actionHi: "",
  target: "venue",
};

const toForm = (u) => ({
  dateEn: u.date?.en ?? "",
  dateHi: u.date?.hi ?? "",
  categoryEn: u.category?.en ?? "",
  categoryHi: u.category?.hi ?? "",
  titleEn: u.title?.en ?? "",
  titleHi: u.title?.hi ?? "",
  detailEn: u.detail?.en ?? "",
  detailHi: u.detail?.hi ?? "",
  actionEn: u.actionLabel?.en ?? "",
  actionHi: u.actionLabel?.hi ?? "",
  target: u.target ?? "venue",
});

const fromForm = (f) => ({
  date: { en: f.dateEn, hi: f.dateHi },
  category: { en: f.categoryEn, hi: f.categoryHi },
  title: { en: f.titleEn, hi: f.titleHi },
  detail: { en: f.detailEn, hi: f.detailHi },
  actionLabel: { en: f.actionEn, hi: f.actionHi },
  target: f.target,
});

const downloadJson = (filename, value) => {
  const blob = new Blob([`${JSON.stringify(value, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (password !== OPS_PASSWORD) {
      setError("Wrong password");
      return;
    }
    onLogin("static-ops");
  };

  return (
    <form className="ops-card ops-login" onSubmit={submit}>
      <h1>Wedding workspace</h1>
      <p>Sign in to post bulletin updates and edit the wedding details.</p>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
      </label>
      {error && <p className="ops-error">{error}</p>}
      <button type="submit" disabled={!password}>
        Sign in
      </button>
    </form>
  );
}

function UpdateForm({ initial, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(initial);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const field = (label, key, multiline = false) => (
    <label>
      {label}
      {multiline ? <textarea rows={3} value={form[key]} onChange={set(key)} /> : <input value={form[key]} onChange={set(key)} />}
    </label>
  );

  return (
    <form
      className="ops-update-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(fromForm(form));
      }}
    >
      <div className="ops-grid">
        {field("Date (English)", "dateEn")}
        {field("Date (Hindi)", "dateHi")}
        {field("Category (English)", "categoryEn")}
        {field("Category (Hindi)", "categoryHi")}
        {field("Title (English)", "titleEn")}
        {field("Title (Hindi)", "titleHi")}
        {field("Detail (English)", "detailEn", true)}
        {field("Detail (Hindi)", "detailHi", true)}
        {field("Button label (English)", "actionEn")}
        {field("Button label (Hindi)", "actionHi")}
        <label>
          Button scrolls to
          <select value={form.target} onChange={set("target")}>
            <option value="events">Programme</option>
            <option value="dress-code">Dress code</option>
            <option value="venue">Venue</option>
            <option value="timeline">Important dates</option>
            <option value="things-to-know">Little notes</option>
          </select>
        </label>
      </div>
      <div className="ops-actions">
        <button type="submit">{submitLabel}</button>
        {onCancel && (
          <button type="button" className="ops-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function Ops() {
  const { content, updates, saveContent, saveUpdates } = useSite();
  const [token, setToken] = useState(() => window.sessionStorage.getItem(TOKEN_KEY) || "");
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [json, setJson] = useState("");

  useEffect(() => {
    document.title = "Wedding workspace";
  }, []);

  useEffect(() => {
    if (content) setJson(JSON.stringify(content, null, 2));
  }, [content]);

  const login = (value) => {
    window.sessionStorage.setItem(TOKEN_KEY, value);
    setToken(value);
  };

  const run = async (task, success) => {
    setError("");
    setMessage("");
    try {
      await task();
      setMessage(success);
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  if (!token) {
    return (
      <div className="ops-page">
        <Login onLogin={login} />
      </div>
    );
  }

  return (
    <div className="ops-page">
      <header className="ops-header">
        <h1>Wedding workspace</h1>
        <div className="ops-actions">
          <a href="/" target="_blank" rel="noreferrer">
            View site ↗
          </a>
          <button
            type="button"
            className="ops-secondary"
            onClick={() => {
              window.sessionStorage.removeItem(TOKEN_KEY);
              setToken("");
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      {message && <p className="ops-success">{message}</p>}
      {error && <p className="ops-error">{error}</p>}

      <section className="ops-card">
        <h2>Post a bulletin update</h2>
        <UpdateForm
          key={`new-${updates.length}`}
          initial={emptyUpdate}
          submitLabel="Publish update"
          onSubmit={(body) =>
            run(async () => {
              const next = [{ ...body, id: crypto.randomUUID() }, ...updates];
              await saveUpdates(next);
              downloadJson("updates.json", next);
            }, "Update published. Replace client/public/data/updates.json with the downloaded file for live.")
          }
        />
      </section>

      <section className="ops-card">
        <h2>Published updates</h2>
        {updates.length === 0 && <p>No updates yet.</p>}
        {updates.map((update) => (
          <article key={update.id} className="ops-update">
            {editing === update.id ? (
              <UpdateForm
                initial={toForm(update)}
                submitLabel="Save changes"
                onCancel={() => setEditing(null)}
                onSubmit={(body) =>
                  run(async () => {
                    const next = updates.map((u) => (u.id === update.id ? { ...body, id: update.id } : u));
                    await saveUpdates(next);
                    downloadJson("updates.json", next);
                    setEditing(null);
                  }, "Update saved. Replace client/public/data/updates.json with the downloaded file for live.")
                }
              />
            ) : (
              <>
                <div>
                  <small>
                    {update.category?.en} · {update.date?.en}
                  </small>
                  <h3>{update.title?.en}</h3>
                  <p>{update.detail?.en}</p>
                </div>
                <div className="ops-actions">
                  <button type="button" className="ops-secondary" onClick={() => setEditing(update.id)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ops-danger"
                    onClick={() => {
                      if (window.confirm("Delete this update?")) {
                        run(async () => {
                          const next = updates.filter((u) => u.id !== update.id);
                          await saveUpdates(next);
                          downloadJson("updates.json", next);
                        }, "Update deleted. Replace client/public/data/updates.json with the downloaded file for live.");
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
      </section>

      <section className="ops-card">
        <h2>Wedding details (JSON)</h2>
        <p>Names, dates, events, dress code, venue, family and FAQs. Every text has an English (`en`) and Hindi (`hi`) version.</p>
        <textarea className="ops-json" value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
        <div className="ops-actions">
          <button
            type="button"
            onClick={() => {
              let parsed;
              try {
                parsed = JSON.parse(json);
              } catch (err) {
                setError(`Invalid JSON: ${err.message}`);
                return;
              }
              run(async () => {
                await saveContent(parsed);
                downloadJson("wedding.json", parsed);
              }, "Wedding details saved. Replace client/public/data/wedding.json with the downloaded file for live.");
            }}
          >
            Save details
          </button>
          <button type="button" className="ops-secondary" onClick={() => setJson(JSON.stringify(content, null, 2))}>
            Reset
          </button>
        </div>
      </section>
    </div>
  );
}
