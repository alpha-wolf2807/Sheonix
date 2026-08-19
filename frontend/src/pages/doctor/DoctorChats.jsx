import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import '../mother/ChatPanel.css';

export default function DoctorChats() {
  const { roomType } = useParams(); // 'mother_doctor' | 'nurse_doctor'
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [urgent, setUrgent] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { setActiveId(null); loadThreads(); }, [roomType]);
  useEffect(() => { if (activeId) loadMessages(); }, [activeId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function loadThreads() {
    try {
      const t = await api.get(`/api/chat/${roomType}/threads`);
      setThreads(t);
      if (t.length) setActiveId(t[0].counterpartId);
    } catch (e) { setThreads([]); }
  }

  async function loadMessages() {
    try { setMessages(await api.get(`/api/chat/${roomType}/messages?with=${activeId}`)); } catch (e) { /* noop */ }
  }

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    setText(''); setUrgent(false);
    try {
      await api.post(`/api/chat/${roomType}/send`, { roomType, receiverId: activeId, message: text, urgentFlag: urgent });
      loadMessages();
    } catch (e) { /* noop */ }
  }

  const label = roomType === 'nurse_doctor' ? 'Nurse Chats' : 'Mother Chats';

  return (
    <>
      <PortalHeader title={label} subtitle="Conversations with your active care contacts." />
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20 }}>
        <div>
          <div className="chat-thread-list">
            {threads.length === 0 && <div className="p-empty">No conversations yet.</div>}
            {threads.map((t) => (
              <div key={t.counterpartId} className={`chat-thread-item ${activeId === t.counterpartId ? 'active' : ''}`} onClick={() => setActiveId(t.counterpartId)}>
                <span style={{ fontSize: 13.5 }}>{t.counterpartName}</span>
                {t.unread > 0 && <span className="status-pill status-urgent"><span className="dot" />{t.unread}</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="chat-panel" style={{ height: 'calc(100vh - 260px)' }}>
          <div className="chat-messages">
            {messages.map((m) => (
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
            <label className="chat-urgent-toggle"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> Urgent</label>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" disabled={!activeId} />
            <button type="submit" className="p-btn p-btn-primary" disabled={!activeId}>Send</button>
          </form>
        </div>
      </div>
    </>
  );
}
