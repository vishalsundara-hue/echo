import * as React from 'react';
import { FolderKanban, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Drawer } from '@/components/ui/modal';
import {
  EmptyState,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatPercent } from '@/lib/utils';
import type { Project } from '@/types/echo';

export function ProjectsPage() {
  const {
    activeOrgId,
    currentUser,
    documents,
    decisions,
    incidents,
    openCitationSource,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [healthFilter, setHealthFilter] = React.useState('all');
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);

  React.useEffect(() => {
    let alive = true;
    echoService.getProjects(currentUser, activeOrgId).then((res) => {
      if (!alive) return;
      setProjects(res.items);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (healthFilter !== 'all' && p.health !== healthFilter) return false;
      if (
        q &&
        !`${p.name} ${p.code} ${p.department} ${p.technologies.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [projects, healthFilter, searchQuery]);

  const projectDocs = selectedProject
    ? documents.filter(
        (d) => d.orgId === activeOrgId && d.projectId === selectedProject.id,
      )
    : [];
  const projectDecisions = selectedProject
    ? decisions.filter(
        (d) => d.orgId === activeOrgId && d.projectId === selectedProject.id,
      )
    : [];
  const projectIncidents = selectedProject
    ? incidents.filter(
        (i) => i.orgId === activeOrgId && i.projectId === selectedProject.id,
      )
    : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects Directory"
        description="Authorised organisational projects with health status, technologies, knowledge coverage, and linked evidence"
      />

      <SecurityBoundaryNotice scopeLabel={`${currentUser.role.toUpperCase()} project access`} />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, code, technologies..."
            className="pl-8"
            aria-label="Search projects"
          />
        </div>
        <Select
          aria-label="Filter by project health"
          value={healthFilter}
          onChange={(e) => setHealthFilter(e.target.value)}
        >
          <option value="all">All Health States</option>
          <option value="healthy">Healthy</option>
          <option value="at_risk">At Risk</option>
          <option value="critical">Critical</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No authorised projects matched"
          description="Adjust your search or switch demo roles to inspect other restricted workspaces."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <div>
                  <div className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4 text-[#2563EB]" />
                    <span className="font-mono text-xs text-[#64748B]">{p.code}</span>
                    <Badge
                      variant={
                        p.health === 'healthy'
                          ? 'success'
                          : p.health === 'at_risk'
                            ? 'warning'
                            : 'critical'
                      }
                    >
                      {p.health.replace('_', ' ')}
                    </Badge>
                  </div>
                  <CardTitle className="mt-1.5">{p.name}</CardTitle>
                  <CardDescription>
                    {p.department} · Lead: {p.lead}
                  </CardDescription>
                </div>
                <Badge variant="neutral" className="font-mono">
                  {p.confidentiality}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs leading-relaxed text-[#475569]">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.technologies.map((t) => (
                    <Badge key={t} variant="accent">
                      {t}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs">
                  <span className="text-[#64748B]">
                    Coverage <strong className="text-[#111827]">{formatPercent(p.knowledgeCoverage)}</strong> ·{' '}
                    {p.openIncidentsCount} open incident(s)
                  </span>
                  <Button size="sm" variant="outline" onClick={() => setSelectedProject(p)}>
                    Inspect Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject ? `${selectedProject.code}: ${selectedProject.name}` : 'Project'}
        subtitle={
          selectedProject
            ? `${selectedProject.department} · Lead: ${selectedProject.lead}`
            : ''
        }
      >
        {selectedProject && (
          <div className="space-y-5 text-xs">
            <p className="text-sm text-[#334155]">{selectedProject.description}</p>

            <div>
              <h4 className="mb-2 font-semibold uppercase tracking-wider text-[#64748B]">
                Linked Documents ({projectDocs.length})
              </h4>
              <div className="space-y-1.5">
                {projectDocs.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => openCitationSource(d.id)}
                    className="flex w-full items-center justify-between rounded border border-[#E5E7EB] px-3 py-2 text-left hover:bg-[#F8FAFC]"
                  >
                    <span className="font-medium text-[#2563EB]">{d.title}</span>
                    <Badge variant={d.validity === 'valid' ? 'success' : 'warning'}>
                      {d.validity}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-semibold uppercase tracking-wider text-[#64748B]">
                Decision DNA ({projectDecisions.length})
              </h4>
              <div className="space-y-1.5">
                {projectDecisions.map((dec) => (
                  <div key={dec.id} className="rounded border border-[#E5E7EB] p-2.5">
                    <span className="font-mono font-semibold text-[#6366F1]">{dec.code}</span>{' '}
                    <span className="font-medium text-[#111827]">{dec.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-semibold uppercase tracking-wider text-[#64748B]">
                Incidents ({projectIncidents.length})
              </h4>
              <div className="space-y-1.5">
                {projectIncidents.map((inc) => (
                  <div key={inc.id} className="rounded border border-[#E5E7EB] p-2.5">
                    <span className="font-mono font-semibold text-[#DC2626]">{inc.code}</span>{' '}
                    <span className="font-medium text-[#111827]">{inc.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
