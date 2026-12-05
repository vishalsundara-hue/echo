import * as React from 'react';
import {
  Activity,
  CheckCircle2,
  FileText,
  GitBranch,
  GitPullRequest,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useEcho } from '@/context/EchoContext';
import { formatDateTime } from '@/lib/utils';
import type { IncidentTimelineEvent } from '@/types/echo';

const EVENT_ICONS: Record<IncidentTimelineEvent['type'], React.ReactNode> = {
  document: <FileText className="h-3.5 w-3.5 text-[#64748B]" />,
  event: <Activity className="h-3.5 w-3.5 text-[#D97706]" />,
  decision: <GitBranch className="h-3.5 w-3.5 text-[#6366F1]" />,
  solution: <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />,
  outcome: <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />,
  github: <GitPullRequest className="h-3.5 w-3.5 text-[#111827]" />,
};

export function MemoryReplayTimeline({
  events,
  title = 'Organisational Memory Replay',
}: {
  events: IncidentTimelineEvent[];
  title?: string;
}) {
  const { openCitationSource } = useEcho();

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
        {title}
      </h4>
      <ol className="relative space-y-4 border-l border-[#E5E7EB] pl-5">
        {events.map((ev) => (
          <li key={ev.id} className="relative">
            <span className="absolute -left-[29px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5E7EB] bg-white">
              {EVENT_ICONS[ev.type]}
            </span>
            <div className="rounded-md border border-[#E5E7EB] bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="neutral" className="capitalize">
                    {ev.type}
                  </Badge>
                  <span className="text-xs font-semibold text-[#111827]">{ev.title}</span>
                </div>
                <span className="font-mono text-[11px] text-[#64748B]">
                  {formatDateTime(ev.timestamp)}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">{ev.detail}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Actor: {ev.actor}</span>
                {ev.sourceDocId && (
                  <button
                    type="button"
                    onClick={() => openCitationSource(ev.sourceDocId!)}
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    Open source evidence →
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
