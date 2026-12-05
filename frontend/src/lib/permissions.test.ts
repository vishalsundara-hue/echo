import { describe, expect, it } from 'vitest';
import { DEMO_DOCUMENTS, DEMO_USERS } from '@/data/demoData';
import { canAccessResource, filterAuthorised } from '@/lib/permissions';

describe('RBAC and multi-tenant isolation', () => {
  it('blocks employee from viewing hr_confidential and executive_only documents', () => {
    const employee = DEMO_USERS['org-apex'].employee;
    const hrDoc = DEMO_DOCUMENTS.find((d) => d.id === 'doc-106')!;
    const execDoc = DEMO_DOCUMENTS.find((d) => d.id === 'doc-110')!;

    expect(canAccessResource(employee, 'org-apex', hrDoc)).toBe(false);
    expect(canAccessResource(employee, 'org-apex', execDoc)).toBe(false);
  });

  it('allows HR partner to view hr_confidential but blocks executive_only', () => {
    const hrUser = DEMO_USERS['org-apex'].hr;
    const hrDoc = DEMO_DOCUMENTS.find((d) => d.id === 'doc-106')!;
    const execDoc = DEMO_DOCUMENTS.find((d) => d.id === 'doc-110')!;

    expect(canAccessResource(hrUser, 'org-apex', hrDoc)).toBe(true);
    expect(canAccessResource(hrUser, 'org-apex', execDoc)).toBe(false);
  });

  it('enforces strict organisation tenant isolation', () => {
    const apexExec = DEMO_USERS['org-apex'].executive;
    const meridianDoc = DEMO_DOCUMENTS.find((d) => d.orgId === 'org-meridian')!;

    expect(canAccessResource(apexExec, 'org-apex', meridianDoc)).toBe(false);
    const { allowed, deniedCount } = filterAuthorised(apexExec, 'org-apex', [meridianDoc]);
    expect(allowed).toHaveLength(0);
    expect(deniedCount).toBe(1);
  });
});
