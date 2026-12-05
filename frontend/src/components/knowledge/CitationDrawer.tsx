import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileText,
  GitBranch,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Drawer } from '@/components/ui/modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useEcho } from '@/context/EchoContext';
import { canAccessResource } from '@/lib/permissions';
import { formatDateTime } from '@/lib/utils';

export function CitationDrawer() {
  const {
    documents,
    citationPreviewDocId,
    citationPreviewSectionHeading,
    closeCitationSource,
    currentUser,
    activeOrgId,
  } = useEcho();
  const location = useLocation();

  const doc = React.useMemo(
    () => documents.find((d) => d.id === citationPreviewDocId) ?? null,
    [documents, citationPreviewDocId],
  );

  // Revalidate citation permission every time the drawer renders
  const permitted = doc ? canAccessResource(currentUser, activeOrgId, doc) : false;

  return (
    <Drawer
      open={Boolean(citationPreviewDocId)}
      onClose={closeCitationSource}
      title={doc ? doc.title : 'Source Evidence'}
      subtitle={
        doc
          ? `${doc.fileType} · ${doc.folderPath} · Author: ${doc.author}`
          : 'Document lookup'
      }
      widthClass="max-w-2xl"
    >
      {!doc ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
          Referenced document could not be located in the current tenant store.
        </div>
      ) : !permitted ? (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 text-[#DC2626]" />
            <div>
              <h4 className="text-sm font-semibold text-[#991B1B]">
                Citation Access Denied by RBAC Boundary
              </h4>
              <p className="mt-1 text-xs text-[#B91C1C]">
                Your current role (<strong>{currentUser.role}</strong>) is not authorised to view{' '}
                <code className="font-mono">{doc.confidentiality}</code> documents in this
                organisation. Backend citation revalidation blocked preview/download.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
            <span className="text-[#111827]">
              Citation permission verified for <strong>{currentUser.email}</strong>
            </span>
            <Badge variant="neutral" className="ml-auto font-mono">
              {doc.confidentiality}
            </Badge>
            <Badge
              variant={
                doc.validity === 'valid'
                  ? 'success'
                  : doc.validity === 'conflicting' || doc.validity === 'outdated'
                    ? 'warning'
                    : 'neutral'
              }
            >
              {doc.validity}
            </Badge>
          </div>

          {doc.validity === 'outdated' || doc.validity === 'conflicting' ? (
            <div className="flex items-start gap-2.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <div>
                <p className="font-medium">Knowledge Decay Flag: {doc.validity.toUpperCase()}</p>
                <p className="mt-0.5">
                  This historical record is preserved for auditability. Verify against newer ADRs
                  before applying configuration guidance.
                </p>
              </div>
            </div>
          ) : null}

          <div>
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Document Sections & Grounded Passages
            </h4>
            <div className="space-y-3">
              {doc.sections.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No extracted sections available (ingestion status: {doc.ingestionStatus}).
                </p>
              ) : (
                doc.sections.map((sec) => {
                  const highlighted =
                    citationPreviewSectionHeading &&
                    sec.heading.toLowerCase().includes(citationPreviewSectionHeading.toLowerCase());
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-lg border p-3.5 ${
                        highlighted
                          ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                          : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#111827]">
                          {sec.heading}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B]">
                          Page {sec.pageNumber}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#334155]">{sec.excerpt}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E7EB] p-3">
              <p className="mb-1.5 text-xs font-semibold text-[#111827]">Extracted Technologies</p>
              <div className="flex flex-wrap gap-1.5">
                {doc.extractedEntities.technologies.length > 0 ? (
                  doc.extractedEntities.technologies.map((t) => (
                    <Badge key={t} variant="accent">
                      {t}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#64748B]">None extracted</span>
                )}
              </div>
            </div>
            <div className="rounded-lg border border-[#E5E7EB] p-3">
              <p className="mb-1.5 text-xs font-semibold text-[#111827]">Extracted People & Refs</p>
              <div className="flex flex-wrap gap-1.5">
                {doc.extractedEntities.people.map((p) => (
                  <Badge key={p} variant="neutral">
                    {p}
                  </Badge>
                ))}
                {doc.extractedEntities.decisions.map((d) => (
                  <Badge key={d} variant="indigo">
                    {d}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <GitBranch className="h-3.5 w-3.5" />
              Version History (Preserved)
            </h4>
            <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB]">
              {doc.versions.map((ver) => (
                <div key={ver.version} className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#111827]">{ver.version}</span>
                      <span className="text-[#64748B]">by {ver.updatedBy}</span>
                    </div>
                    <p className="mt-0.5 text-[#475569]">{ver.changeNote}</p>
                  </div>
                  <span className="shrink-0 text-[#64748B]">{formatDateTime(ver.updatedAt)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <FileText className="h-3.5 w-3.5" />
              <span className="font-mono">{doc.fileName}</span>
            </div>
            <div className="flex items-center gap-2">
              {location.pathname !== '/documents' && (
                <Button variant="outline" size="sm" asChild onClick={closeCitationSource}>
                  <Link to="/documents">Open in Documents</Link>
                </Button>
              )}
              <Button size="sm" onClick={closeCitationSource}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}

export function OrgIsolationBadge({ orgName }: { orgName: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
      <Building2 className="h-3 w-3 text-[#2563EB]" />
      {orgName}
    </span>
  );
}
