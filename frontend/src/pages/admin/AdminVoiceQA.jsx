import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AdminVoiceQA() {
  const [qa, setQa] = useState([]);
  const [unanswered, setUnanswered] = useState([]);
  const [form, setForm] = useState({ question: '', keywords: '', answer: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const [q, u] = await Promise.all([api.get('/api/admin/voice-qa'), api.get('/api/admin/voice-qa/unanswered')]);
      setQa(q); setUnanswered(u);
    } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/api/admin/voice-qa', {
        question: form.question,
        keywords: form.keywords.split(',').map(k => k.trim()).filter(Boolean),
        answer: form.answer
      });
      setForm({ question: '', keywords: '', answer: '' });
      load();
    } catch (e) { /* noop */ }
    setSubmitting(false);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Voice Assistant Q&A" subtitle="Manage the answer bank and review what mothers are asking that isn't covered yet." />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 28 }}>
        <form onSubmit={submit} className="p-card">
          <span className="p-card-label">Add Q&A Pair</span>
          <div className="p-field"><label>Question</label><input required value={form.question} onChange={(e) => setForm(f => ({ ...f, question: e.target.value }))} /></div>
          <div className="p-field"><label>Keywords (comma separated)</label><input required value={form.keywords} onChange={(e) => setForm(f => ({ ...f, keywords: e.target.value }))} /></div>
          <div className="p-field"><label>Answer</label>
            <textarea required rows={3} value={form.answer} onChange={(e) => setForm(f => ({ ...f, answer: e.target.value }))}
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: 11, color: 'var(--ink)', fontFamily: 'inherit', width: '100%' }} />
          </div>
          <button type="submit" className="p-btn p-btn-primary" disabled={submitting}>{submitting ? 'Saving…' : 'Add to Bank'}</button>
        </form>

        <div>
          <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Unanswered Questions ({unanswered.length})</span>
          {unanswered.length === 0 ? (
            <div className="p-empty">Nothing unanswered right now.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
              {unanswered.map((u) => (
                <div key={u._id} className="p-card" style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: 13.5 }}>"{u.transcript}"</span>
                </div>
              ))}
            </div>
          )}

          <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Current Bank ({qa.length})</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {qa.map((q) => (
              <div key={q._id} className="p-card" style={{ padding: '12px 16px' }}>
                <div style={{ fontSize: 13.5, color: 'var(--ink)' }}>{q.question}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>{q.answer}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
