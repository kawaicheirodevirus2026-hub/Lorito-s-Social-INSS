import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  db,
  doc,
  handleFirestoreError,
  makeSafeId,
  OperationType,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  trackAnalyticsEvent,
  updateDoc,
} from '../lib/firebase';
import type { ChatMessage, SavedChatSession } from '../types';

interface AssistantChatProps {
  user: User | null;
  initialContext: string;
  resumedSession: SavedChatSession | null;
  onClearResumed: () => void;
}

const STARTER_PROMPTS = [
  'Como saber se posso ter direito ao BPC/LOAS?',
  'O que preciso levar na perícia médica do INSS?',
  'Como emitir o extrato CNIS pelo Meu INSS?',
  'Recebi uma carta de exigência do INSS, o que devo fazer?',
];

const INITIAL_GREETING: ChatMessage = {
  role: 'model',
  text: 'Olá! Eu sou o Lorito\'s Assistente Social. Estou aqui para conversar com você em linguagem simples, responder dúvidas sobre benefícios do INSS e BPC/LOAS, ajudar na organização de documentos e explicar próximos passos nos canais oficiais.\n\nPara começarmos, conte com suas palavras o que você está buscando hoje — e lembre-se: nunca informe seu CPF, senha do Gov.br ou dados bancários aqui.',
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  user,
  initialContext,
  resumedSession,
  onClearResumed,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (resumedSession) {
      setMessages(
        resumedSession.messages.length > 0
          ? resumedSession.messages
          : [INITIAL_GREETING],
      );
      setActiveSessionId(resumedSession.id);
      setSavedNotice('Conversa carregada do seu Painel.');
    }
  }, [resumedSession]);

  useEffect(() => {
    if (initialContext && !resumedSession) {
      setMessages([
        INITIAL_GREETING,
        {
          role: 'model',
          text: `Recebi o resumo da sua consulta (${initialContext}). Como posso ajudar você agora a dar o próximo passo?`,
        },
      ]);
    }
  }, [initialContext, resumedSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', text: trimmed },
    ];
    setMessages(nextMessages);
    setInput('');
    setErrorMsg('');
    setSavedNotice('');
    setLoading(true);

    try {
      const apiMessages = nextMessages
        .filter((m, idx) => !(idx === 0 && m.role === 'model'))
        .slice(-24);

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          context: initialContext,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao conversar com o assistente.');
      }

      setMessages((prev) => [
        ...prev,
        { role: 'model', text: data.reply || 'Não consegui responder agora.' },
      ]);
      void trackAnalyticsEvent('assistente_mensagem', 'chat');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível obter resposta agora. Tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSession = async () => {
    if (messages.length <= 1) return;
    setSaving(true);
    setErrorMsg('');
    setSavedNotice('');

    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }

      const sessionId = activeSessionId || makeSafeId('chat');
      const firstUserMsg = messages.find((m) => m.role === 'user')?.text || "Atendimento Lorito's";
      const lastMsg = messages[messages.length - 1]?.text || '';
      const trimmedMessages = messages.slice(-40).map((m) => ({
        role: m.role,
        text: m.text.slice(0, 3900),
      }));

      const path = `users/${currentUser.uid}/chatSessions/${sessionId}`;
      const sessionRef = doc(db, 'users', currentUser.uid, 'chatSessions', sessionId);
      try {
        if (activeSessionId) {
          await updateDoc(sessionRef, {
            title: firstUserMsg.slice(0, 140),
            preview: lastMsg.slice(0, 480),
            messages: trimmedMessages,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(sessionRef, {
            userId: currentUser.uid,
            title: firstUserMsg.slice(0, 140),
            preview: lastMsg.slice(0, 480),
            messages: trimmedMessages,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setActiveSessionId(sessionId);
        setSavedNotice('Conversa salva no seu Painel para retomar quando quiser.');
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, path);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível salvar a conversa.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleNewChat = () => {
    onClearResumed();
    setActiveSessionId(null);
    setMessages([INITIAL_GREETING]);
    setSavedNotice('');
    setErrorMsg('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[var(--accent-secondary)]">
            Orientação individual em linguagem simples
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)]">
            Lorito&apos;s Assistente Social
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Diferencia fatos confirmados de possibilidades a verificar no Meu INSS (135) ou CRAS.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={saving || messages.length <= 1}
            onClick={handleSaveSession}
            className="tron-glow-accent inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 sm:text-sm"
          >
            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Salvando...' : 'Salvar conversa'}</span>
          </button>
          <button
            type="button"
            onClick={handleNewChat}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nova conversa</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="themed-card mt-6 overflow-hidden rounded-2xl border">
        <div className="themed-surface-alt flex items-center justify-between border-b px-5 py-3 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
            Proteção LGPD: não informe CPF, senha Gov.br ou dados bancários.
          </span>
          <span>Canais oficiais: Meu INSS · 135</span>
        </div>

        <div className="h-[460px] space-y-4 overflow-y-auto p-5 sm:p-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap sm:text-base ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : 'themed-surface-alt border text-[var(--text-primary)]'
                }`}
              >
                {msg.role === 'model' && (
                  <p className="mb-1 font-display text-xs font-bold text-[var(--accent-secondary)]">
                    Lorito&apos;s Assistente Social
                  </p>
                )}
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="themed-surface-alt inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
                <span>Lorito&apos;s está organizando sua resposta...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="themed-surface-alt border-t px-5 py-3">
          <p className="mb-2 text-xs font-semibold text-[var(--text-muted)]">
            Sugestões rápidas para começar:
          </p>
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(prompt)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-link)] hover:text-[var(--accent-link)] disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-end gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
        >
          <label htmlFor="chat-input" className="sr-only">
            Escreva sua dúvida para o Lorito&apos;s Assistente Social
          </label>
          <textarea
            id="chat-input"
            rows={2}
            maxLength={2500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="Escreva sua dúvida com calma... (ex: trabalhei na roça e quero saber da aposentadoria rural)"
            className="flex-1 resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none sm:text-base"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-secondary)] px-5 py-3 text-sm font-bold text-[var(--accent-secondary-text)] transition-colors hover:bg-[var(--accent-secondary-hover)] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Enviar</span>
          </button>
        </form>
      </div>
    </div>
  );
};
