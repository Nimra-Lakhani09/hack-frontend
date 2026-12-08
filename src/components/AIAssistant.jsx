import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

export default function AIAssistant() {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ from: 'bot', text: lang === 'ur' ? 'السلام علیکم! میں آپ کو صحیح سروس ڈھونڈنے میں مدد دے سکتا ہوں۔' : 'Assalam o Alaikum! I can help you find the right service.' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState(null);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput(''); setMsgs((m) => [...m, { from: 'me', text }]); setBusy(true);
    try {
      const { data } = await api.post('/ai/chat', { message: text, lang });
      setSource(data.source);
      setMsgs((m) => [...m, { from: 'bot', text: data.reply }]);
    } catch (err) { setMsgs((m) => [...m, { from: 'bot', text: errMsg(err) }]); } finally { setBusy(false); }
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label={t('ai.title')}
        className="no-print fixed bottom-24 end-4 z-40 grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white shadow-lg dark:text-navy lg:bottom-6">
        {open ? <X /> : <Bot />}
      </button>
      {open && (
        <div className="card no-print fixed bottom-40 end-4 z-40 flex h-[26rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden lg:bottom-24">
          <div className="border-b border-line bg-brand-soft px-4 py-3">
            <p className="font-display font-bold">{t('ai.title')}</p>
            <p className="text-xs text-muted">{source === 'faq' ? t('ai.faq') : source === 'ai' ? t('ai.live') : ''}</p>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div key={i} className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-sm', m.from === 'me' ? 'ms-auto bg-brand text-white dark:text-navy' : 'bg-brand-soft')}>{m.text}</div>
            ))}
            {busy && <div className="skeleton h-8 w-24" />}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-2">
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('ai.ph')} />
            <button className="btn-primary !px-3" disabled={busy} aria-label="Send"><Send size={16} className="rtl:rotate-180" /></button>
          </form>
        </div>
      )}
    </>
  );
}
