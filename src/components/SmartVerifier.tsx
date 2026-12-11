import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Loader2,
  MessageSquareHeart,
  RotateCcw,
  ShieldAlert,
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
} from '../lib/firebase';
import type {
  AppPage,
  EligibilityAnalysisResult,
  EligibilityAnswers,
} from '../types';

interface SmartVerifierProps {
  user: User | null;
  onNavigate: (page: AppPage) => void;
  onOpenBenefit: (slug: string) => void;
  onOpenChecklistForBenefit: (slug: string) => void;
  onStartAssistantWithContext: (contextText: string) => void;
}

const SITUATION_OPTIONS = [
  'Tenho uma deficiência ou problema de saúde',
  'Estou desempregado',
  'Tenho 65 anos ou mais',
  'Quero me aposentar',
  'Sou familiar de alguém que precisa de benefício',
  'Já tive um benefício negado',
];

const AGE_OPTIONS = [
  'Até 17 anos',
  '18 a 44 anos',
  '45 a 64 anos',
  '65 anos ou mais',
];

const INITIAL_ANSWERS: EligibilityAnswers = {
  situation: '',
  ageBracket: '',
  workStatus: '',
  hasClt: '',
  hasInssContribution: '',
  isAwayFromWork: '',
  hasDisabilityOrImpairment: '',
  dailyDifficulties: '',
  householdIncome: '',
  householdSize: '',
  hasCadUnico: '',
  priorRequest: '',
  priorDenial: '',
  extraContext: '',
};

export const SmartVerifier: React.FC<SmartVerifierProps> = ({
  user,
  onNavigate,
  onOpenBenefit,
  onOpenChecklistForBenefit,
  onStartAssistantWithContext,
}) => {
  const [step, setStep] = useState<number>(1);
  const [answers, setAnswers] = useState<EligibilityAnswers>(INITIAL_ANSWERS);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<EligibilityAnalysisResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const updateAnswer = <K extends keyof EligibilityAnswers>(
    field: K,
    value: EligibilityAnswers[K],
  ) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
    setErrorMsg('');
  };

  const canAdvanceStep = (): boolean => {
    if (step === 1) return Boolean(answers.situation);
    if (step === 2) return Boolean(answers.ageBracket);
    if (step === 3)
      return Boolean(
        answers.workStatus &&
          answers.hasClt &&
          answers.hasInssContribution &&
          answers.isAwayFromWork,
      );
    if (step === 4)
      return Boolean(answers.hasDisabilityOrImpairment && answers.dailyDifficulties);
    if (step === 5)
      return Boolean(
        answers.householdIncome &&
          answers.householdSize &&
          answers.hasCadUnico &&
          answers.priorRequest &&
          answers.priorDenial,
      );
    return true;
  };

  const handleAnalyze = async () => {
    if (!canAdvanceStep()) {
      setErrorMsg('Por favor, selecione uma resposta para todas as perguntas desta etapa.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSavedNotice('');

    try {
      const response = await fetch('/api/ai/analyze-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao consultar análise.');
      }
      setResult(data as EligibilityAnalysisResult);
      setStep(6);
      void trackAnalyticsEvent('verificador_concluido', answers.situation.slice(0, 60));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a análise agora. Tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConsultation = async () => {
    if (!result) return;
    setSaving(true);
    setSavedNotice('');
    setErrorMsg('');

    try {
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      const id = makeSafeId('cons');
      const path = `users/${currentUser.uid}/consultations/${id}`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'consultations', id), {
          userId: currentUser.uid,
          situation: answers.situation.slice(0, 120),
          ageBracket: answers.ageBracket.slice(0, 60),
          workStatus: answers.workStatus.slice(0, 80),
          hasInssContribution: answers.hasInssContribution.slice(0, 60),
          hasDisabilityOrImpairment: answers.hasDisabilityOrImpairment.slice(0, 60),
          householdIncome: answers.householdIncome.slice(0, 80),
          hasCadUnico: answers.hasCadUnico.slice(0, 60),
          aiSummary: result.resumoAcolhedor.slice(0, 4000),
          suggestedSlugs: result.possiveisBeneficios
            .map((b) => b.slug.slice(0, 80))
            .slice(0, 12),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSavedNotice('Consulta salva no seu Painel do Usuário com segurança.');
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, path);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a consulta agora.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setAnswers(INITIAL_ANSWERS);
    setResult(null);
    setStep(1);
    setErrorMsg('');
    setSavedNotice('');
  };

  const renderChoiceGroup = (
    label: string,
    options: string[],
    selected: string,
    onSelect: (val: string) => void,
  ) => (
    <div className="space-y-3">
      <p className="font-display text-base font-bold text-[var(--text-primary)]">{label}</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((option) => {
          const isSelected = selected === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                isSelected
                  ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)] ring-1 ring-[var(--accent-link)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-alt)]'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold text-[var(--accent-secondary)]">
          Lorito&apos;s Assistente Social · Análise inicial gratuita
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Verificador Inteligente de Benefícios
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Responda às perguntas em linguagem simples. Não pedimos CPF nem senha Gov.br.
        </p>
      </div>

      {step <= 5 && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span className="tabular-nums">Etapa {step} de 5</span>
            <span className="tabular-nums">{Math.round((step / 5) * 100)}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-alt)]">
            <div
              className="h-full rounded-full bg-[var(--accent-secondary)] transition-all duration-200"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <p>{errorMsg}</p>
        </div>
      )}

      {step === 1 && (
        <div className="themed-card rounded-2xl border p-6 sm:p-8">
          <div className="mb-6 rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] p-4 text-base leading-relaxed text-[var(--accent-soft-text)]">
            <p className="font-display font-bold text-[var(--accent-link)]">
              Lorito&apos;s Assistente Social
            </p>
            <p className="mt-1">
              Olá! Vou ajudar você a entender quais benefícios sociais ou previdenciários podem se encaixar na sua situação.
            </p>
          </div>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Qual é a sua situação atualmente?
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SITUATION_OPTIONS.map((option) => {
              const selected = answers.situation === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    updateAnswer('situation', option);
                    setStep(2);
                  }}
                  className={`flex min-h-[56px] items-center justify-between rounded-xl border px-5 py-4 text-left text-base font-semibold transition-colors ${
                    selected
                      ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] hover:border-[var(--accent-link)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <span>{option}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {answers.situation === 'Já tive um benefício negado' && (
            <div className="themed-surface-alt mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm">
              <span className="text-[var(--text-secondary)]">
                Deseja analisar diretamente o motivo da carta de indeferimento?
              </span>
              <button
                type="button"
                onClick={() => onNavigate('negativa')}
                className="font-bold text-[var(--accent-link)] hover:underline"
              >
                Ir para &ldquo;Meu benefício foi negado&rdquo;
              </button>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="themed-card rounded-2xl border p-6 sm:p-8">
          <p className="text-sm font-medium text-[var(--text-muted)]">
            Situação selecionada: {answers.situation}
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
            Qual é a sua faixa de idade?
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Se você está consultando para um familiar, informe a faixa de idade da pessoa que precisa do benefício.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {AGE_OPTIONS.map((option) => {
              const selected = answers.ageBracket === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    updateAnswer('ageBracket', option);
                    setStep(3);
                  }}
                  className={`flex min-h-[56px] items-center justify-between rounded-xl border px-5 py-4 text-left text-base font-semibold transition-colors ${
                    selected
                      ? 'border-[var(--accent-link)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] hover:border-[var(--accent-link)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <span>{option}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="themed-card space-y-7 rounded-2xl border p-6 sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Histórico de trabalho e contribuições ao INSS
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Essas respostas ajudam a diferenciar benefícios previdenciários (que exigem contribuição) de benefícios assistenciais (que não exigem).
            </p>
          </div>

          {renderChoiceGroup(
            'Trabalha atualmente?',
            [
              'Sim, com carteira assinada',
              'Sim, autônomo ou MEI',
              'Sim, atividade rural / agricultura familiar',
              'Não estou trabalhando',
            ],
            answers.workStatus,
            (val) => updateAnswer('workStatus', val),
          )}

          {renderChoiceGroup(
            'Já trabalhou com carteira assinada?',
            ['Sim', 'Não', 'Não tenho certeza'],
            answers.hasClt,
            (val) => updateAnswer('hasClt', val),
          )}

          {renderChoiceGroup(
            'Já contribuiu para o INSS?',
            [
              'Sim, contribuo atualmente',
              'Já contribuí no passado',
              'Nunca contribuí',
              'Não tenho certeza',
            ],
            answers.hasInssContribution,
            (val) => updateAnswer('hasInssContribution', val),
          )}

          {renderChoiceGroup(
            'Está afastado do trabalho por motivo de saúde ou acidente?',
            ['Sim, estou afastado', 'Não', 'Não se aplica'],
            answers.isAwayFromWork,
            (val) => updateAnswer('isAwayFromWork', val),
          )}
        </div>
      )}

      {step === 4 && (
        <div className="themed-card space-y-7 rounded-2xl border p-6 sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Condições de saúde, deficiência e atividades do dia a dia
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Informações tratadas com privacidade rigorosa conforme a LGPD, sem identificação por CPF.
            </p>
          </div>

          {renderChoiceGroup(
            'Possui alguma deficiência ou impedimento de longo prazo (físico, mental, intelectual ou sensorial)?',
            [
              'Sim, com acompanhamento ou laudo',
              'Em investigação médica',
              'Não possuo',
            ],
            answers.hasDisabilityOrImpairment,
            (val) => updateAnswer('hasDisabilityOrImpairment', val),
          )}

          {renderChoiceGroup(
            'Possui dificuldades para trabalhar ou realizar atividades cotidianas?',
            [
              'Sim, dificuldade importante ou incapacidade',
              'Sim, dificuldade moderada',
              'Não possuo dificuldades',
            ],
            answers.dailyDifficulties,
            (val) => updateAnswer('dailyDifficulties', val),
          )}
        </div>
      )}

      {step === 5 && (
        <div className="themed-card space-y-7 rounded-2xl border p-6 sm:p-8">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Renda familiar, Cadastro Único e histórico de pedidos
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Última etapa antes de analisarmos quais benefícios merecem investigação.
            </p>
          </div>

          {renderChoiceGroup(
            'Qual é a renda familiar mensal aproximada da casa?',
            [
              'Sem renda no momento',
              'Até 1 salário mínimo no total',
              'Entre 1 e 2 salários mínimos',
              'Acima de 2 salários mínimos',
            ],
            answers.householdIncome,
            (val) => updateAnswer('householdIncome', val),
          )}

          {renderChoiceGroup(
            'Quantas pessoas moram na mesma residência (incluindo você)?',
            ['1 pessoa', '2 pessoas', '3 pessoas', '4 ou mais pessoas'],
            answers.householdSize,
            (val) => updateAnswer('householdSize', val),
          )}

          {renderChoiceGroup(
            'Está inscrito no Cadastro Único (CadÚnico)?',
            [
              'Sim, atualizado nos últimos 2 anos',
              'Sim, mas pode estar desatualizado',
              'Não possuo CadÚnico',
              'Não sei dizer',
            ],
            answers.hasCadUnico,
            (val) => updateAnswer('hasCadUnico', val),
          )}

          {renderChoiceGroup(
            'Já solicitou algum benefício no INSS?',
            ['Nunca solicitei', 'Já solicitei e aguardo resposta', 'Já solicitei anteriormente'],
            answers.priorRequest,
            (val) => updateAnswer('priorRequest', val),
          )}

          {renderChoiceGroup(
            'Já teve algum pedido negado?',
            ['Sim, já tive pedido negado', 'Não'],
            answers.priorDenial,
            (val) => updateAnswer('priorDenial', val),
          )}

          <div>
            <label
              htmlFor="extraContext"
              className="block font-display text-base font-bold text-[var(--text-primary)]"
            >
              Quer contar algum detalhe adicional? (Opcional — não informe CPF ou senhas)
            </label>
            <textarea
              id="extraContext"
              rows={3}
              maxLength={500}
              value={answers.extraContext}
              onChange={(e) => updateAnswer('extraContext', e.target.value)}
              placeholder="Exemplo: sofri um acidente há 4 meses ou sou trabalhadora rural..."
              className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-link)] focus:outline-none"
            />
          </div>
        </div>
      )}

      {step <= 5 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 1 || loading}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => {
                if (!canAdvanceStep()) {
                  setErrorMsg('Selecione uma opção para cada pergunta antes de avançar.');
                  return;
                }
                setStep((s) => s + 1);
              }}
              className="tron-glow-accent inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)]"
            >
              <span>Próxima etapa</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleAnalyze}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--accent-secondary)] px-7 py-3 text-base font-bold text-[var(--accent-secondary-text)] hover:bg-[var(--accent-secondary-hover)] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Analisando possibilidades...</span>
                </>
              ) : (
                <>
                  <span>Ver possíveis benefícios</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {step === 6 && result && (
        <div className="space-y-6">
          <div className="themed-card rounded-2xl border p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[var(--accent-secondary)]">
                Orientação preliminar gerada pelo Lorito&apos;s Assistente Social
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Refazer consulta</span>
              </button>
            </div>

            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
              Possibilidades que merecem ser investigadas
            </h2>

            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {result.resumoAcolhedor}
            </p>

            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              <span className="font-bold">Aviso importante: </span>
              {result.advertenciaIndependencia}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveConsultation}
                className="tron-glow-accent inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--accent-primary-text)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Salvando...'
                    : user
                    ? 'Salvar no Meu Painel'
                    : 'Entrar com Google e salvar'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStartAssistantWithContext(
                    `Fiz o verificador de benefícios. Situação: ${answers.situation}; Idade: ${answers.ageBracket}; INSS: ${answers.hasInssContribution}; Deficiência/Saúde: ${answers.hasDisabilityOrImpairment}; Renda: ${answers.householdIncome}; CadÚnico: ${answers.hasCadUnico}. Possíveis benefícios sugeridos: ${result.possiveisBeneficios.map((b) => b.nome).join(', ')}.`,
                  )
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
              >
                <MessageSquareHeart className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Tirar dúvidas com o Assistente</span>
              </button>
            </div>

            {savedNotice && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-secondary)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{savedNotice}</span>
              </p>
            )}
          </div>

          <div className="space-y-4">
            {result.possiveisBeneficios.map((item) => (
              <div
                key={item.slug + item.nome}
                className="themed-card rounded-2xl border p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--accent-link)]">
                      {item.nivelCompatibilidade}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                      {item.nome}
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {item.justificativaSimples}
                </p>

                <div className="themed-surface-alt mt-4 rounded-xl border p-4">
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    O que ainda precisa ser verificado oficialmente:
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.oQueVerificar}</p>
                </div>

                {item.proximosPassos.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-[var(--text-primary)]">Próximos passos recomendados:</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
                      {item.proximosPassos.map((passo, idx) => (
                        <li key={idx}>{passo}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={() => onOpenBenefit(item.slug)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft-bg)] px-4 py-2 text-sm font-semibold text-[var(--accent-link)]"
                  >
                    <span>Ver guia completo do benefício</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChecklistForBenefit(item.slug)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
                  >
                    <FileCheck2 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                    <span>Organizar documentos</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="themed-card rounded-2xl border p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Documentos iniciais para separar
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {result.documentosPrioritarios.map((docItem, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="themed-card rounded-2xl border p-6">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Perícia, CadÚnico e canais oficiais
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {result.orientacaoPericiaOuCadUnico}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href="https://www.gov.br/meuinss"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-link)] hover:underline"
                >
                  <span>Acessar Meu INSS</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://www.gov.br/mds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-link)] hover:underline"
                >
                  <span>Portal MDS / CadÚnico</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
