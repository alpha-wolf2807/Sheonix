import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function MotherCommunity() {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try { setPosts(await api.get('/api/community/posts')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api.post('/api/community/posts', { content: text });
      setText('');
      load();
    } catch (e) { /* noop */ }
  }

  return (
    <>
      <PortalHeader title="Community" subtitle="Connect with other mothers at a similar stage." />

      <form onSubmit={submit} className="p-card" style={{ marginBottom: 24 }}>
        <textarea
          className="p-field-textarea"
          rows={3}
          placeholder="Share something with the community…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 12, color: 'var(--ink)', fontFamily: 'inherit', resize: 'vertical' }}
        />
        <button type="submit" className="p-btn p-btn-primary" style={{ marginTop: 12 }}>Post</button>
      </form>

      {loading ? (
        <div className="p-loading"><span className="p-spin" /> Loading posts…</div>
      ) : posts.length === 0 ? (
        <div className="p-empty">No posts yet — be the first to share.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {posts.map((p) => (
            <div key={p._id} className="p-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>{p.authorName || 'Mother'}</strong>
                {p.verifiedBadge && <span className="status-pill status-stable"><span className="dot" />Verified Health Worker</span>}
              </div>
              <p style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{p.content}</p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
