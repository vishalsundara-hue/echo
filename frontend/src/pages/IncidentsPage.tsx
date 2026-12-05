import * as React from 'react';
import { Activity, FileText, History, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import {
  EmptyState,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { MemoryReplayTimeline } from '@/components/knowledge/MemoryReplayTimeline';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatDateTime } from '@/lib/utils';
import type { IncidentRecord } from '@/types/echo';

export function IncidentsPage() {
  const { activeOrgId, currentUser, incidents, openCitationSource } = useEcho();

  const [scopedIncidents, setScopedIncidents] = React.useState<IncidentRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    echoService.getIncidents(currentUser, activeOrgId, incidents).then((res) => {
      if (!alive) return;
      setScopedIncidents(res.items);
      setSelectedId((prev) =>
        prev && res.items.some((i) => i.id === prev) ? prev : res.items[0]?.id ?? null,
      );
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, incidents]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedIncidents.filter((inc) => {
      if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
      if (
        q &&
        !`${inc.code} ${inc.title} ${inc.rootCause} ${inc.technologies.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedIncidents, statusFilter, searchQuery]);

  const selectedIncident =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Incidents & Organisational Memory Replay"
        description="Reconstruct incident timelines across documents, GitHub signals, decisions, root causes, and verified solutions"
      />

      <SecurityBoundaryNotice scopeLabel={`${currentUser.role.toUpperCase()} incident & postmortem access`} />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident code, root cause, tech..."
            className="pl-8"
            aria-label="Search incidents"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="mitigated">Mitigated</option>
          <option value="resolved">Resolved</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No incidents in current scope"
          description="No authorised incidents match the selected filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Incident List */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#DC2626]" />
                  Incident Registry ({filtered.length})
                </CardTitle>
                <CardDescription>Select an incident to launch Memory Replay</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-[#E5E7EB] p-0">
              {filtered.map((inc) => {
                const active = selectedIncident?.id === inc.id;
                return (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => setSelectedId(inc.id)}
                    className={`w-full px-5 py-3.5 text-left transition-colors ${
                      active ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#111827]">
                        {inc.code}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant={
                            inc.severity === 'critical'
                              ? 'critical'
                              : inc.severity === 'high'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {inc.severity}
                        </Badge>
                        <Badge
                          variant={inc.status === 'resolved' ? 'success' : 'accent'}
                        >
                          {inc.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#111827]">{inc.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      {inc.department} · {formatDateTime(inc.occurredAt)}
                    </p>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Detail + Memory Replay */}
          <div className="lg:col-span-7">
            {selectedIncident && (
              <Card>
                <CardHeader>
                  <div>
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-[#2563EB]" />
                      <CardTitle>
                        {selectedIncident.code}: {selectedIncident.title}
                      </CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      Technologies: {selectedIncident.technologies.join(', ')}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2]/60 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#991B1B]">
                        Root Cause
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#7F1D1D]">
                        {selectedIncident.rootCause}
                      </p>
                    </div>
                    <div className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4]/70 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                        Verified Solution
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#14532D]">
                        {selectedIncident.solution}
                      </p>
                    </div>
                  </div>

                  {selectedIncident.relatedDocIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[#64748B]">Source Documents:</span>
                      {selectedIncident.relatedDocIds.map((docId) => (
                        <Button
                          key={docId}
                          size="sm"
                          variant="outline"
                          onClick={() => openCitationSource(docId)}
                        >
                          <FileText className="h-3 w-3" />
                          Open {docId}
                        </Button>
                      ))}
                    </div>
                  )}

                  <MemoryReplayTimeline events={selectedIncident.timeline} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
