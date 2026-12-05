import * as React from 'react';
import { CheckCircle2, FileText, GitBranch, Plus, Search, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import {
  EmptyState,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import type { DecisionRecord, Project } from '@/types/echo';

export function DecisionsPage() {
  const {
    activeOrgId,
    currentUser,
    decisions,
    documents,
    createDecision,
    updateDecisionStatus,
    openCitationSource,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDecisions, setScopedDecisions] = React.useState<DecisionRecord[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [validityFilter, setValidityFilter] = React.useState('all');
  const [createOpen, setCreateOpen] = React.useState(false);

  // Form state
  const [title, setTitle] = React.useState('');
  const [projectId, setProjectId] = React.useState('proj-checkout');
  const [rationale, setRationale] = React.useState('');
  const [rejectedOption, setRejectedOption] = React.useState('');
  const [rejectedReason, setRejectedReason] = React.useState('');
  const [expectedOutcome, setExpectedOutcome] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDecisions(currentUser, activeOrgId, decisions),
    ]).then(([projRes, decRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      if (projRes.items.length > 0 && !projRes.items.some((p) => p.id === projectId)) {
        setProjectId(projRes.items[0].id);
      }
      setScopedDecisions(decRes.items);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, decisions, projectId]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedDecisions.filter((d) => {
      if (validityFilter !== 'all' && d.validity !== validityFilter) return false;
      if (q && !`${d.code} ${d.title} ${d.rationale} ${d.decisionMaker}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [scopedDecisions, validityFilter, searchQuery]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rationale.trim()) return;
    createDecision({
      title: title.trim(),
      date: new Date().toISOString().slice(0, 10),
      projectId,
      decisionMaker: currentUser.name,
      status: 'awaiting_review',
      rationale: rationale.trim(),
      evidenceDocIds: documents.filter((d) => d.orgId === activeOrgId).slice(0, 1).map((d) => d.id),
      alternativesRejected: rejectedOption.trim()
        ? [{ option: rejectedOption.trim(), reasonRejected: rejectedReason.trim() || 'Trade-off rejected during review' }]
        : [],
      expectedOutcome: expectedOutcome.trim() || 'Tracked via Foresight outcome verification.',
      actualOutcome: 'Pending outcome measurement.',
      validity: 'valid',
      confidenceScore: 0.85,
      confidentiality: 'public_internal',
    });
    setTitle('');
    setRationale('');
    setRejectedOption('');
    setRejectedReason('');
    setExpectedOutcome('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Decision DNA"
        description="Preserves the reasoning, rejected alternatives, evidence, expected vs actual outcomes, and current validity behind every architectural & operational decision"
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Record Decision
          </Button>
        }
      />

      <SecurityBoundaryNotice scopeLabel={`${currentUser.role.toUpperCase()} Decision DNA view`} />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search DEC code, rationale, owner..."
            className="pl-8"
            aria-label="Search decisions"
          />
        </div>
        <Select
          aria-label="Filter by validity"
          value={validityFilter}
          onChange={(e) => setValidityFilter(e.target.value)}
        >
          <option value="all">All Validity States</option>
          <option value="valid">Valid</option>
          <option value="needs_review">Needs Review</option>
          <option value="superseded">Superseded</option>
          <option value="invalidated">Invalidated</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Decision DNA records matched"
          description="Try clearing your search or create a new Decision DNA record."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((dec) => {
            const proj = projects.find((p) => p.id === dec.projectId);
            return (
              <Card key={dec.id}>
                <CardHeader>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#6366F1]">
                        {dec.code}
                      </span>
                      <CardTitle>{dec.title}</CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      Project: {proj?.name ?? dec.projectId} · Decision-Maker: {dec.decisionMaker} ·
                      Date: {dec.date}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        dec.validity === 'valid'
                          ? 'success'
                          : dec.validity === 'needs_review'
                            ? 'warning'
                            : 'critical'
                      }
                    >
                      Validity: {dec.validity.replace('_', ' ')}
                    </Badge>
                    <Badge variant="neutral" className="capitalize">
                      {dec.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-7">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Rationale & Context
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#334155]">{dec.rationale}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                        <p className="text-[11px] font-semibold text-[#111827]">Expected Outcome</p>
                        <p className="mt-1 text-xs text-[#475569]">{dec.expectedOutcome}</p>
                      </div>
                      <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                        <p className="text-[11px] font-semibold text-[#111827]">Actual Outcome</p>
                        <p className="mt-1 text-xs text-[#475569]">{dec.actualOutcome}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 lg:col-span-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Alternatives Rejected ({dec.alternativesRejected.length})
                      </p>
                      <div className="mt-1.5 space-y-2">
                        {dec.alternativesRejected.length === 0 ? (
                          <p className="text-xs text-[#64748B]">None recorded.</p>
                        ) : (
                          dec.alternativesRejected.map((alt, i) => (
                            <div
                              key={i}
                              className="rounded-md border border-[#E5E7EB] p-2.5 text-xs"
                            >
                              <p className="flex items-center gap-1.5 font-medium text-[#111827]">
                                <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                                {alt.option}
                              </p>
                              <p className="mt-0.5 text-[#64748B]">{alt.reasonRejected}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {dec.evidenceDocIds.map((docId) => (
                          <Button
                            key={docId}
                            size="sm"
                            variant="outline"
                            onClick={() => openCitationSource(docId)}
                          >
                            <FileText className="h-3 w-3" />
                            Evidence
                          </Button>
                        ))}
                      </div>
                      {dec.status === 'awaiting_review' && (
                        <Button
                          size="sm"
                          onClick={() => updateDecisionStatus(dec.id, 'approved')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve Decision
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Record Decision DNA"
        subtitle="Capture rationale, rejected alternatives, and expected outcome for future Foresight comparison"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">Decision Title</label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Enforce connection timeout ceiling on Checkout gRPC clients"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">Project</label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full">
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">Rationale</label>
            <Textarea
              required
              rows={3}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Why was this path chosen and what historical risk does it mitigate?"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Rejected Alternative
              </label>
              <Input
                value={rejectedOption}
                onChange={(e) => setRejectedOption(e.target.value)}
                placeholder="Alternative option considered"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">
                Reason Rejected
              </label>
              <Input
                value={rejectedReason}
                onChange={(e) => setRejectedReason(e.target.value)}
                placeholder="Trade-off or failure risk"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">Expected Outcome</label>
            <Input
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="Measurable reliability or latency outcome"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-3">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <GitBranch className="h-3.5 w-3.5" />
              Save Decision DNA
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
