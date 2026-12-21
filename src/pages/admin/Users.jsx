import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, ShieldBan, ShieldCheck, Trash2, RefreshCw } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import DetailModal from '../../components/common/DetailModal.jsx';
import ReasonModal from '../../components/common/ReasonModal.jsx';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  getUsers,
  getAdminUsers,
  getLearners,
  getMentors,
  getBlockedUserIds,
  getUserDetail,
  blockUser,
  unblockUser,
  deleteUser,
} from '../../services/userService.js';

const PAGE_SIZE = 20;

const TABS = [
  { id: 'all', label: 'All LMS Users' },
  { id: 'admin-users', label: 'Admin Users' },
  { id: 'learners', label: 'Learners (roleId=1)' },
  { id: 'mentors', label: 'Mentors (roleId=2)' },
  { id: 'blocked', label: 'Blocked Users' },
];

function formatRole(row) {
  if (Array.isArray(row.roles) && row.roles.length > 0) return row.roles.join(', ');
  if (row.role) return row.role;
  if (row.roleId === 1) return 'Learner';
  if (row.roleId === 2) return 'Mentor';
  return row.roleId ?? '—';
}

export default function Users() {
  const toast = useToast();

  const [tab, setTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [roleId, setRoleId] = useState('');
  const [blocked, setBlocked] = useState('');
  const [emailVerified, setEmailVerified] = useState('');
  const [page, setPage] = useState(0);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ totalElements: 0, totalPages: 0, page: 0, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Detail modal state
  const [detailUserId, setDetailUserId] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Action modal state
  const [blockTarget, setBlockTarget] = useState(null);
  const [unblockTarget, setUnblockTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Debounce search input -> q
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      setQ(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let result;
      if (tab === 'learners') {
        result = await getLearners({ q, page, size: PAGE_SIZE });
      } else if (tab === 'mentors') {
        result = await getMentors({ q, page, size: PAGE_SIZE });
      } else if (tab === 'admin-users') {
        result = await getAdminUsers({ page, size: PAGE_SIZE });
      } else if (tab === 'blocked') {
        result = await getUsers({ q, blocked: 'true', page, size: PAGE_SIZE });
      } else {
        result = await getUsers({
          q,
          roleId,
          blocked,
          emailVerified,
          page,
          size: PAGE_SIZE,
        });
      }

      let content = result.content || [];

      if (tab === 'blocked' || (tab === 'all' && blocked === 'true')) {
        content = content.map((u) => ({ ...u, blocked: true }));
      } else if (tab === 'all' && blocked === 'false') {
        content = content.map((u) => ({ ...u, blocked: false }));
      } else if (content.some((u) => typeof u.blocked !== 'boolean')) {
        const blockedIds = await getBlockedUserIds().catch(() => new Set());
        content = content.map((u) => ({
          ...u,
          blocked: typeof u.blocked === 'boolean' ? u.blocked : blockedIds.has(u.id),
        }));
      }

      setRows(content);
      setMeta({
        totalElements: result.totalElements,
        totalPages: result.totalPages,
        page: result.page,
        size: result.size,
      });
    } catch (err) {
      setError(err.message || 'Failed to load users.');
      toast.error(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [tab, q, roleId, blocked, emailVerified, page, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setPage(0);
  };

  const openDetail = async (row) => {
    const id = row.id;
    setDetailUserId(id);
    setDetailData(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const data = await getUserDetail(id);
      setDetailData(data);
    } catch (err) {
      setDetailError(err.message || 'Failed to load user detail.');
      toast.error(err.message || 'Failed to load user detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBlock = async (reason) => {
    if (!blockTarget) return;
    const targetId = blockTarget.id;
    setActionLoading(true);
    try {
      await blockUser(targetId, { reason });
      toast.success('User blocked successfully.');
      setBlockTarget(null);
      await fetchUsers();
      if (detailUserId === targetId) {
        openDetail({ id: targetId });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to block user.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnblock = async (reason) => {
    if (!unblockTarget) return;
    const targetId = unblockTarget.id;
    setActionLoading(true);
    try {
      await unblockUser(targetId, { reason });
      toast.success('User unblocked successfully.');
      setUnblockTarget(null);
      await fetchUsers();
      if (detailUserId === targetId) {
        openDetail({ id: targetId });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to unblock user.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await deleteUser(deleteTarget.id);
      toast.success('User deleted successfully.');
      if (detailUserId === deleteTarget.id) {
        setDetailUserId(null);
      }
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to delete user.');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (r) => (
        <span className="cell-title">
          {r.fullName || r.name || r.email || r.emailMasked || 'User'}
        </span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (r) => r.email || r.emailMasked || '—',
    },
    {
      key: 'role',
      header: 'Role',
      render: (r) => formatRole(r),
    },
    {
      key: 'emailVerified',
      header: 'Email Verified',
      render: (r) =>
        r.emailVerified === true ? (
          <Badge>Verified</Badge>
        ) : r.emailVerified === false ? (
          <Badge>Unverified</Badge>
        ) : (
          '—'
        ),
    },
    {
      key: 'blocked',
      header: 'Status',
      render: (r) =>
        r.blocked ? (
          <Badge>Blocked</Badge>
        ) : r.status ? (
          <Badge>{r.status}</Badge>
        ) : (
          <Badge>Active</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button type="button" variant="ghost" size="sm" onClick={() => openDetail(r)}>
            <Eye size={14} /> View
          </Button>
          {r.blocked ? (
            <Button type="button" variant="primary" size="sm" onClick={() => setUnblockTarget(r)}>
              <ShieldCheck size={14} /> Unblock
            </Button>
          ) : (
            <Button type="button" variant="ghost" size="sm" onClick={() => setBlockTarget(r)}>
              <ShieldBan size={14} /> Block
            </Button>
          )}
          <Button type="button" variant="danger" size="sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      ),
    },
  ];

  const detailFooter =
    detailData && !detailLoading ? (
      detailData.blocked ? (
        <Button type="button" variant="primary" onClick={() => setUnblockTarget(detailData)}>
          <ShieldCheck size={15} /> Unblock user
        </Button>
      ) : (
        <Button type="button" variant="danger" onClick={() => setBlockTarget(detailData)}>
          <ShieldBan size={15} /> Block user
        </Button>
      )
    ) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Users</h1>
          <p className="page-sub">Manage LMS users, learners, mentors, access blocks, and soft deletions.</p>
        </div>
        <Button type="button" variant="ghost" onClick={fetchUsers} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <Card>
        <div className="toolbar">
          <div className="pills" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={tab === t.id ? 'pill active' : 'pill'}
                onClick={() => handleTabChange(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="filter-row">
            {tab !== 'admin-users' && (
              <div className="search">
                <Search size={16} />
                <input
                  placeholder="Search users (q)…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
            )}

            {tab === 'all' && (
              <>
                <select
                  className="filter-select"
                  aria-label="Filter by roleId"
                  value={roleId}
                  onChange={(e) => {
                    setPage(0);
                    setRoleId(e.target.value);
                  }}
                >
                  <option value="">All roles (roleId)</option>
                  <option value="1">Learner (roleId=1)</option>
                  <option value="2">Mentor (roleId=2)</option>
                </select>

                <select
                  className="filter-select"
                  aria-label="Filter by blocked status"
                  value={blocked}
                  onChange={(e) => {
                    setPage(0);
                    setBlocked(e.target.value);
                  }}
                >
                  <option value="">All status (blocked)</option>
                  <option value="false">Not blocked (false)</option>
                  <option value="true">Blocked (true)</option>
                </select>

                <select
                  className="filter-select"
                  aria-label="Filter by email verification"
                  value={emailVerified}
                  onChange={(e) => {
                    setPage(0);
                    setEmailVerified(e.target.value);
                  }}
                >
                  <option value="">All verification (emailVerified)</option>
                  <option value="true">Verified (true)</option>
                  <option value="false">Unverified (false)</option>
                </select>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <Button type="button" variant="ghost" size="sm" onClick={fetchUsers}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <p className="empty">Loading users…</p>
        ) : rows.length > 0 ? (
          <>
            <DataTable columns={columns} rows={rows} />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              totalElements={meta.totalElements}
              size={meta.size}
              onPageChange={setPage}
              disabled={loading}
            />
          </>
        ) : (
          <p className="empty">No users found. Try adjusting your search or filters.</p>
        )}
      </Card>

      <DetailModal
        open={detailUserId !== null}
        title={detailData?.fullName || detailData?.name || detailData?.email || 'User Detail'}
        data={detailData}
        loading={detailLoading}
        error={detailError}
        onClose={() => setDetailUserId(null)}
        footer={detailFooter}
      />

      <ReasonModal
        open={!!blockTarget}
        title="Block user"
        description={
          blockTarget
            ? `Block ${blockTarget.fullName || blockTarget.name || blockTarget.email || 'this user'}?`
            : ''
        }
        label="Reason"
        placeholder="Policy violation"
        confirmText="Block user"
        confirmVariant="danger"
        loading={actionLoading}
        onConfirm={handleBlock}
        onCancel={() => setBlockTarget(null)}
      />

      <ReasonModal
        open={!!unblockTarget}
        title="Unblock user"
        description={
          unblockTarget
            ? `Restore access for ${unblockTarget.fullName || unblockTarget.name || unblockTarget.email || 'this user'}?`
            : ''
        }
        label="Reason"
        placeholder="Issue resolved"
        confirmText="Unblock user"
        confirmVariant="primary"
        loading={actionLoading}
        onConfirm={handleUnblock}
        onCancel={() => setUnblockTarget(null)}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete user?"
        message={
          deleteTarget
            ? `Soft delete ${deleteTarget.fullName || deleteTarget.name || deleteTarget.email || 'this user'}?`
            : ''
        }
        confirmText="Delete user"
        confirmVariant="danger"
        icon={Trash2}
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
