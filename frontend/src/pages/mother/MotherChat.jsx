import React, { useEffect, useRef, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import './ChatPanel.css';

export default function MotherChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function load() {
    try {
      const data = await api.get('/api/chat/mother_doctor/messages');
      setMessages(data);
    } catch (e) { /* ignore poll errors */ }
    setLoading(false);
  }

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const body = { roomType: 'mother_doctor', message: text, urgentFlag: urgent };
    setText(''); setUrgent(false);
    try {
      await api.post('/api/chat/mother_doctor/send', body);
      load();
    } catch (e) { /* noop */ }
  }

  return (
    <>
      <PortalHeader title="Chat with your Doctor" subtitle="Direct line to the doctor assigned to your care." />
      <div className="chat-panel">
        <div className="chat-messages">
          {loading ? (
            <div className="p-loading"><span className="p-spin" /> Loading conversation…</div>
          ) : messages.length === 0 ? (
            <div className="p-empty">No messages yet — say hello.</div>
          ) : messages.map((m) => (
            <div key={m._id} className={`chat-bubble-row ${m.senderId === user.id ? 'sent' : 'received'}`}>
              <div className={`chat-bubble ${m.senderId === user.id ? 'chat-bubble-sent' : 'chat-bubble-received'}`}>
                {m.urgentFlag && <span className="chat-urgent-tag">Urgent</span>}
                {m.message}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form className="chat-input-row" onSubmit={send}>
          <label className="chat-urgent-toggle">
            <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Urgent
          </label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
          />
          <button type="submit" className="p-btn p-btn-primary">Send</button>
        </form>
      </div>
    </>
  );
}
