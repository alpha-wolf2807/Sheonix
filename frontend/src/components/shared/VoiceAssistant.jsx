import React, { useState, useRef, useCallback } from 'react';
import { api } from '../../lib/api';
import { MicIcon } from './icons';
import './VoiceAssistant.css';

export default function VoiceAssistant() {
  const [state, setState] = useState('idle'); // idle | listening | processing | speaking
  const [transcript, setTranscript] = useState('');
  const [answer, setAnswer] = useState('');
  const [supported] = useState(() => !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  const recognitionRef = useRef(null);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.onstart = () => setState('speaking');
    utter.onend = () => setState('idle');
    window.speechSynthesis.speak(utter);
  }, []);

  const handleQuery = useCallback(async (text) => {
    setState('processing');
    try {
      const res = await api.post('/api/voice/ask', { transcript: text });
      setAnswer(res.answer);
      speak(res.answer);
    } catch (e) {
      const fallback = "I don't have an answer for that yet — I'll make sure it gets added.";
      setAnswer(fallback);
      speak(fallback);
    }
  }, [speak]);

  function startListening() {
    if (!supported) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => { setState('listening'); setTranscript(''); setAnswer(''); };
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text);
      handleQuery(text);
    };
    recognition.onerror = () => setState('idle');
    recognition.onend = () => { if (state === 'listening') setState('idle'); };

    recognitionRef.current = recognition;
    recognition.start();
  }

  function handleClick() {
    if (state === 'listening') {
      recognitionRef.current?.stop();
      setState('idle');
    } else if (state === 'idle') {
      startListening();
    }
  }

  return (
    <div className="voice-assistant">
      {(transcript || answer) && (
        <div className="voice-bubble">
          {transcript && <div className="voice-bubble-you">"{transcript}"</div>}
          {answer && <div className="voice-bubble-answer">{answer}</div>}
        </div>
      )}
      <button
        className={`voice-fab voice-fab--${state}`}
        onClick={handleClick}
        title={supported ? 'Ask Sheon' : 'Voice not supported in this browser'}
        disabled={!supported}
      >
        <MicIcon />
        {state === 'listening' && <span className="voice-pulse" />}
      </button>
    </div>
  );
}
