import * as React from 'react';
import {
  AlertCircle,
  Bot,
  FileText,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader, SecurityBoundaryNotice } from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { formatDateTime } from '@/lib/utils';

const SUGGESTED_PROMPTS = [
  'Why was Checkout PR #418 flagged against historical incidents?',
  'What is the mandatory asyncpg setting under PgBouncer in Payment Gateway v3?',
  'What caused alert fatigue in the Q4 Observability Audit?',
  'What did the FY26 HR burnout assessment reveal about Payments on-call rotations?',
];

export function AssistantPage() {
  const {
    activeOrgId,
    currentUser,
    conversations,
    sendAssistantMessage,
    createConversation,
    openCitationSource,
  } = useEcho();

  const orgConversations = React.useMemo(
    () => conversations.filter((c) => c.orgId === activeOrgId),
    [conversations, activeOrgId],
  );

  const [activeConvId, setActiveConvId] = React.useState<string>(
    orgConversations[0]?.id ?? '',
  );
  const [prompt, setPrompt] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!orgConversations.some((c) => c.id === activeConvId)) {
      if (orgConversations[0]) {
        setActiveConvId(orgConversations[0].id);
      } else {
        const created = createConversation('Organisational Q&A');
        setActiveConvId(created);
      }
    }
  }, [activeOrgId, orgConversations, activeConvId, createConversation]);

  const activeConv =
    orgConversations.find((c) => c.id === activeConvId) ?? orgConversations[0];

  const handleSend = async (text: string) => {
    const clean = text.trim();
    if (!clean || !activeConv) return;
    setPrompt('');
    setSubmitting(true);
    try {
      await sendAssistantMessage(activeConv.id, clean);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Organisational Assistant"
        description="Evidence-backed Q&A over authorised documents, decisions, and incidents. Every factual claim cites exact page & section passages."
        badge={<Badge variant="warning">DEMO RAG SIMULATION</Badge>}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const id = createConversation('New Organisational Thread');
              setActiveConvId(id);
            }}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New Thread
          </Button>
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`Pre-retrieval RBAC filter + citation permission revalidation active for ${currentUser.role.toUpperCase()}`}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversations Sidebar */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Conversations</CardTitle>
              <CardDescription>Contextual follow-up threads</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {orgConversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveConvId(conv.id)}
                className={`w-full rounded-md border px-3 py-2.5 text-left text-xs transition-colors ${
                  conv.id === activeConv?.id
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60 font-medium text-[#111827]'
                    : 'border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <p className="truncate">{conv.title}</p>
                <p className="mt-0.5 text-[10px] text-[#64748B]">
                  {conv.messages.length} messages · {formatDateTime(conv.updatedAt)}
                </p>
              </button>
            ))}

            <div className="pt-3 border-t border-[#E5E7EB]">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Suggested Queries (Test RBAC)
              </p>
              <div className="space-y-1.5">
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="w-full rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 text-left text-[11px] text-[#334155] hover:border-[#2563EB] hover:bg-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chat Workspace */}
        <Card className="flex flex-col lg:col-span-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[#2563EB]" />
              <div>
                <CardTitle>{activeConv?.title ?? 'Organisational Q&A'}</CardTitle>
                <CardDescription>
                  Never invents facts or citations · Reports insufficient evidence explicitly
                </CardDescription>
              </div>
            </div>
            <Badge variant="accent" className="gap-1">
              <ShieldCheck className="h-3 w-3" />
              Live RAG Isolated
            </Badge>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <div className="max-h-[460px] space-y-4 overflow-y-auto pr-1">
              {!activeConv || activeConv.messages.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8FAFC] p-8 text-center">
                  <Sparkles className="mx-auto mb-2 h-6 w-6 text-[#2563EB]" />
                  <p className="text-sm font-medium text-[#111827]">
                    Ask about decisions, incidents, reports, or historical solutions
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Try the HR burnout prompt while switching roles between Employee and HR Partner
                    to see restricted context filtered prior to retrieval.
                  </p>
                </div>
              ) : (
                activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg border p-4 ${
                      msg.role === 'user'
                        ? 'ml-8 border-[#BFDBFE] bg-[#EFF6FF]/50'
                        : 'mr-4 border-[#E5E7EB] bg-white'
                    }`}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827]">
                        {msg.role === 'user' ? currentUser.name : 'Project Echo Assistant'}
                      </span>
                      <div className="flex items-center gap-2">
                        {typeof msg.confidence === 'number' && (
                          <Badge variant={msg.insufficientEvidence ? 'warning' : 'success'}>
                            Confidence {Math.round(msg.confidence * 100)}%
                          </Badge>
                        )}
                        {msg.filteredByPermissionCount ? (
                          <Badge variant="critical">
                            {msg.filteredByPermissionCount} restricted doc(s) blocked
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    {msg.insufficientEvidence && (
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Insufficient authorised evidence to verify a full answer
                      </div>
                    )}

                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                      {msg.content}
                    </p>

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-[#E5E7EB] pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Verified Source Citations (Click to inspect exact source)
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {msg.citations.map((cit, idx) => (
                            <button
                              key={cit.id}
                              type="button"
                              onClick={() => openCitationSource(cit.documentId, cit.sectionHeading)}
                              className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-2.5 text-left hover:border-[#2563EB] hover:bg-[#EFF6FF]/40"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                                  <FileText className="h-3 w-3" />
                                  [{idx + 1}] {cit.documentTitle}
                                </span>
                              </div>
                              <p className="mt-0.5 font-mono text-[10px] text-[#64748B]">
                                {cit.sectionHeading} · Page {cit.pageNumber} ·{' '}
                                {Math.round(cit.relevance * 100)}% match
                              </p>
                              <p className="mt-1 line-clamp-2 text-[11px] text-[#475569]">
                                "{cit.passage}"
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(prompt);
              }}
              className="flex items-center gap-2 border-t border-[#E5E7EB] pt-3"
            >
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask a follow-up question grounded in your organisation's corpus..."
                disabled={submitting}
                aria-label="Ask Project Echo Assistant"
              />
              <Button type="submit" disabled={submitting || !prompt.trim()}>
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Retrieving…' : 'Ask'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
