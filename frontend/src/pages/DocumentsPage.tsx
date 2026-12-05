import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  History,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Tabs } from '@/components/ui/tabs';
import {
  EmptyState,
  PageHeader,
  SecurityBoundaryNotice,
} from '@/components/ui/state-views';
import { useEcho } from '@/context/EchoContext';
import { echoService } from '@/services/echoService';
import { formatDate } from '@/lib/utils';
import type {
  IngestionStatus,
  KnowledgeDocument,
  KnowledgeValidity,
  Project,
} from '@/types/echo';

const PAGE_SIZE = 6;

export function DocumentsPage() {
  const {
    activeOrgId,
    currentUser,
    documents,
    uploadDocuments,
    retryDocumentIngestion,
    confirmDocumentClassification,
    updateDocumentValidity,
    openCitationSource,
  } = useEcho();

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [scopedDocs, setScopedDocs] = React.useState<KnowledgeDocument[]>([]);
  const [deniedCount, setDeniedCount] = React.useState(0);

  const [activeTab, setActiveTab] = React.useState<'all' | 'decay' | 'approval' | 'failed'>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [sortOrder, setSortOrder] = React.useState<'newest' | 'oldest' | 'title'>('newest');
  const [page, setPage] = React.useState(1);

  // Upload Modal State
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [uploadProjectId, setUploadProjectId] = React.useState('proj-checkout');
  const [uploadFolder, setUploadFolder] = React.useState('/Architecture/Uploads');
  const [uploadFileType, setUploadFileType] = React.useState<KnowledgeDocument['fileType']>('Markdown');
  const [uploadPreview, setUploadPreview] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    Promise.all([
      echoService.getProjects(currentUser, activeOrgId),
      echoService.getDocuments(currentUser, activeOrgId, documents),
    ]).then(([projRes, docRes]) => {
      if (!alive) return;
      setProjects(projRes.items);
      if (projRes.items.length > 0 && !projRes.items.some((p) => p.id === uploadProjectId)) {
        setUploadProjectId(projRes.items[0].id);
      }
      setScopedDocs(docRes.items);
      setDeniedCount(docRes.deniedCount);
    });
    return () => {
      alive = false;
    };
  }, [activeOrgId, currentUser, documents, uploadProjectId]);

  const filteredDocs = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = scopedDocs.filter((d) => {
      if (activeTab === 'decay' && d.validity === 'valid') return false;
      if (activeTab === 'approval' && d.ingestionStatus !== 'Approval Pending') return false;
      if (activeTab === 'failed' && d.ingestionStatus !== 'Failed') return false;
      if (statusFilter !== 'all' && d.ingestionStatus !== statusFilter) return false;
      if (
        q &&
        !`${d.title} ${d.fileName} ${d.folderPath} ${d.author} ${d.extractedEntities.technologies.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'title') return a.title.localeCompare(b.title);
      if (sortOrder === 'oldest') return a.updatedAt.localeCompare(b.updatedAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [scopedDocs, activeTab, statusFilter, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE));
  const pagedDocs = filteredDocs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  React.useEffect(() => {
    setPage(1);
  }, [activeTab, statusFilter, searchQuery, activeOrgId]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload =
      selectedFiles.length > 0
        ? selectedFiles.map((f) => ({
            name: f.name,
            fileType: uploadFileType,
            projectId: uploadProjectId,
            folderPath: uploadFolder,
            contentPreview: uploadPreview,
          }))
        : [
            {
              name: `echo-note-${new Date().toISOString().slice(0, 10)}.md`,
              fileType: uploadFileType,
              projectId: uploadProjectId,
              folderPath: uploadFolder,
              contentPreview: uploadPreview,
            },
          ];

    uploadDocuments(payload);
    setSelectedFiles([]);
    setUploadPreview('');
    setUploadOpen(false);
  };

  const decayCount = scopedDocs.filter((d) => d.validity !== 'valid').length;
  const approvalCount = scopedDocs.filter((d) => d.ingestionStatus === 'Approval Pending').length;
  const failedCount = scopedDocs.filter((d) => d.ingestionStatus === 'Failed').length;

  const statusBadgeVariant = (status: IngestionStatus) => {
    switch (status) {
      case 'Published':
        return 'success';
      case 'Failed':
        return 'critical';
      case 'Approval Pending':
      case 'Processing':
        return 'warning';
      default:
        return 'neutral';
    }
  };

  const validityBadgeVariant = (validity: KnowledgeValidity) => {
    switch (validity) {
      case 'valid':
        return 'success';
      case 'outdated':
      case 'superseded':
        return 'warning';
      case 'conflicting':
        return 'critical';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organisational Knowledge & Decay"
        description="Upload PDF, DOCX, TXT, Markdown, reports, and meeting transcripts; track ingestion, conflicts, and preserved version history"
        actions={
          <Button size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            Upload / Bulk Ingest
          </Button>
        }
      />

      <SecurityBoundaryNotice
        scopeLabel={`${currentUser.role.toUpperCase()} document scope · ${deniedCount} restricted document(s) hidden`}
      />

      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Tabs
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: 'all', label: 'All Documents', count: scopedDocs.length },
            { value: 'decay', label: 'Knowledge Decay', count: decayCount },
            { value: 'approval', label: 'Approval Pending', count: approvalCount },
            { value: 'failed', label: 'Failed Jobs', count: failedCount },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-60">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, folder, tech..."
              className="pl-8"
              aria-label="Search documents"
            />
          </div>
          <Select
            aria-label="Filter by ingestion status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Uploaded">Uploaded</option>
            <option value="Processing">Processing</option>
            <option value="Approval Pending">Approval Pending</option>
            <option value="Published">Published</option>
            <option value="Failed">Failed</option>
          </Select>
          <Select
            aria-label="Sort documents"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest' | 'title')}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title A–Z</option>
          </Select>
        </div>
      </div>

      {pagedDocs.length === 0 ? (
        <EmptyState
          title="No documents match this view"
          description="Upload a document or clear your filters to inspect organisational knowledge."
          action={
            <Button variant="outline" size="sm" onClick={() => setUploadOpen(true)}>
              Upload Document
            </Button>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Knowledge Corpus ({filteredDocs.length})</CardTitle>
              <CardDescription>
                Original documents, versions, and conflicts are preserved — historical records are never silently deleted
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-2.5">Document & Path</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Ingestion</th>
                  <th className="px-4 py-2.5">Validity / Decay</th>
                  <th className="px-4 py-2.5">Versions</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {pagedDocs.map((doc) => {
                  const proj = projects.find((p) => p.id === doc.projectId);
                  return (
                    <tr key={doc.id} className="hover:bg-[#F8FAFC]">
                      <td className="max-w-md px-5 py-3">
                        <button
                          type="button"
                          onClick={() => openCitationSource(doc.id)}
                          className="flex items-center gap-2 text-left font-medium text-[#111827] hover:text-[#2563EB]"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                          <span className="truncate">{doc.title}</span>
                        </button>
                        <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                          {proj?.code ?? doc.projectId} · {doc.folderPath} · {doc.confidentiality}
                        </p>
                        {doc.failureReason && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC2626]">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            {doc.failureReason}
                          </p>
                        )}
                        {doc.needsHumanConfirmation && (
                          <p className="mt-1 text-[11px] text-[#B45309]">
                            Echo recommendation: place in{' '}
                            <code className="font-mono">{doc.recommendedFolder}</code> and link to ADR-029.
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">{doc.fileType}</td>
                      <td className="px-4 py-3">
                        <Badge variant={statusBadgeVariant(doc.ingestionStatus)}>
                          {doc.ingestionStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={validityBadgeVariant(doc.validity)}>{doc.validity}</Badge>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <History className="h-3 w-3" />
                          {doc.versions[0]?.version ?? 'v1.0'} ({doc.versions.length})
                        </span>
                        <div className="text-[10px]">{formatDate(doc.updatedAt)}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {doc.ingestionStatus === 'Failed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => retryDocumentIngestion(doc.id)}
                            >
                              <RefreshCw className="h-3 w-3" />
                              Retry
                            </Button>
                          )}
                          {doc.needsHumanConfirmation && (
                            <Button
                              size="sm"
                              onClick={() =>
                                confirmDocumentClassification(
                                  doc.id,
                                  doc.recommendedProjectId ?? doc.projectId,
                                  doc.recommendedFolder ?? doc.folderPath,
                                )
                              }
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Confirm
                            </Button>
                          )}
                          {doc.validity === 'conflicting' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateDocumentValidity(doc.id, 'valid')}
                            >
                              Mark Resolved
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openCitationSource(doc.id)}
                          >
                            Inspect
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Page {page} of {totalPages} · Showing {pagedDocs.length} of {filteredDocs.length} documents
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Upload / Bulk Ingestion Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Organisational Knowledge"
        subtitle="Supports PDF, DOCX, TXT, Markdown, Reports, and Meeting Transcripts (single or bulk)"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111827]">
              Select Files (Bulk Upload Supported)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.md,.markdown"
              onChange={(e) => setSelectedFiles(Array.from(e.target.files ?? []))}
              className="block w-full rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-2 text-xs text-[#475569]"
            />
            {selectedFiles.length > 0 && (
              <p className="mt-1 text-[11px] text-[#2563EB]">
                {selectedFiles.length} file(s) staged for extraction & relationship recommendation.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">Project</label>
              <Select
                value={uploadProjectId}
                onChange={(e) => setUploadProjectId(e.target.value)}
                className="w-full"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">Folder Path</label>
              <Input
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value)}
                placeholder="/Architecture/ADR"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#111827]">Document Type</label>
              <Select
                value={uploadFileType}
                onChange={(e) =>
                  setUploadFileType(e.target.value as KnowledgeDocument['fileType'])
                }
                className="w-full"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="TXT">TXT</option>
                <option value="Markdown">Markdown</option>
                <option value="Report">Report</option>
                <option value="Transcript">Meeting Transcript</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#111827]">
              Key Excerpt / Meeting Notes Preview
            </label>
            <Textarea
              rows={4}
              value={uploadPreview}
              onChange={(e) => setUploadPreview(e.target.value)}
              placeholder="Paste excerpt, decision rationale, or transcript notes for immediate demo indexing..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#E5E7EB] pt-3">
            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Start Ingestion Pipeline</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
