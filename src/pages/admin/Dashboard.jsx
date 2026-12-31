import { useCallback, useMemo } from "react";
import { PlayCircle, Video, MapPin, Package, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../../components/dashboard/StatCard.jsx";
import Card from "../../components/common/Card.jsx";
import DataTable from "../../components/common/DataTable.jsx";
import Badge from "../../components/common/Badge.jsx";
import Button from "../../components/common/Button.jsx";
import { useAsyncQuery } from "../../hooks/useAsyncQuery.js";
import {
  getLmsOverview,
  listCourses,
  listTransactions,
} from "../../services/lmsService.js";

const shortcuts = [
  {
    to: "/admin/courses",
    label: "Pre-recorded Courses",
    note: "On-demand modules",
    icon: PlayCircle,
    hot: true,
  },
  {
    to: "/admin/webinars",
    label: "Live Webinars",
    note: "Scheduled broadcasts",
    icon: Video,
  },
  {
    to: "/admin/classes",
    label: "Physical Classes",
    note: "On-site workshops",
    icon: MapPin,
  },
  {
    to: "/admin/products",
    label: "Educational Products",
    note: "Kits & digital tools",
    icon: Package,
  },
];

function humanizeKey(key) {
  return String(key || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// TODO: Align exact overview stat cards once GET /api/v1/admin/lms/overview sample response keys are confirmed.
function extractStats(overview) {
  if (!overview || typeof overview !== "object") return [];
  if (Array.isArray(overview.stats)) {
    return overview.stats.map((item, idx) => ({
      label: item.label || `Metric ${idx + 1}`,
      value: item.value ?? "—",
      note: item.note || "",
    }));
  }

  const cards = [];
  Object.entries(overview).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (typeof value === "number" || typeof value === "string") {
      cards.push({ label: humanizeKey(key), value: String(value), note: "" });
    } else if (typeof value === "object" && !Array.isArray(value)) {
      Object.entries(value).forEach(([subKey, subVal]) => {
        if (typeof subVal === "number" || typeof subVal === "string") {
          cards.push({
            label: `${humanizeKey(key)} – ${humanizeKey(subKey)}`,
            value: String(subVal),
            note: "",
          });
        }
      });
    }
  });
  return cards;
}

export default function Dashboard() {
  const overviewQuery = useAsyncQuery(getLmsOverview, {
    errorMessage: "Failed to load LMS overview.",
  });

  const coursesFetcher = useCallback(
    () => listCourses({ page: 0, size: 5 }),
    [],
  );
  const coursesQuery = useAsyncQuery(coursesFetcher, {
    errorMessage: "Failed to load courses.",
  });

  const txFetcher = useCallback(
    () => listTransactions({ page: 0, size: 5 }),
    [],
  );
  const txQuery = useAsyncQuery(txFetcher, {
    errorMessage: "Failed to load transactions.",
  });

  const statCards = useMemo(
    () => extractStats(overviewQuery.data),
    [overviewQuery.data],
  );
  console.log(statCards);
  const courseRows = coursesQuery.data?.content || [];
  const txRows = txQuery.data?.content || [];

  const refreshAll = () => {
    overviewQuery.reload();
    coursesQuery.reload();
    txQuery.reload();
  };

  const isRefreshing =
    overviewQuery.loading || coursesQuery.loading || txQuery.loading;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-sub">
            Manage educational content and learner engagement.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={refreshAll}
          disabled={isRefreshing}
        >
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      {overviewQuery.error && (
        <div className="alert alert-error" role="alert">
          <span>{overviewQuery.error}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={overviewQuery.reload}
          >
            Retry
          </Button>
        </div>
      )}

      {overviewQuery.loading ? (
        <Card>
          <p className="empty">Loading LMS overview…</p>
        </Card>
      ) : statCards.length > 0 ? (
        <div className="stat-grid">
          {statCards.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      ) : (
        !overviewQuery.error && (
          <Card>
            <p className="empty">No overview metrics returned.</p>
          </Card>
        )
      )}

      <div className="shortcut-grid">
        {shortcuts.map(({ to, label, note, icon: Icon, hot }) => (
          <Link key={to} to={to} className={hot ? "shortcut hot" : "shortcut"}>
            <span className="shortcut-icon">
              <Icon size={20} />
            </span>
            <strong>{label}</strong>
            <span>{note}</span>
          </Link>
        ))}
      </div>

      <div className="two-col">
        <Card
          title="Recent courses"
          action={
            <Link className="link-btn" to="/admin/courses">
              View all
            </Link>
          }
        >
          {coursesQuery.error && (
            <div className="alert alert-error" role="alert">
              <span>{coursesQuery.error}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={coursesQuery.reload}
              >
                Retry
              </Button>
            </div>
          )}
          {coursesQuery.loading ? (
            <p className="empty">Loading courses…</p>
          ) : courseRows.length > 0 ? (
            <DataTable
              rows={courseRows}
              columns={[
                {
                  key: "title",
                  header: "Course",
                  render: (r) => (
                    <span className="cell-title">
                      {r.title || r.name || "Course"}
                    </span>
                  ),
                },
                {
                  key: "category",
                  header: "Category",
                  render: (r) => r.category || r.instructionLanguage || "—",
                },
                {
                  key: "status",
                  header: "Status",
                  render: (r) => (r.status ? <Badge>{r.status}</Badge> : "—"),
                },
              ]}
            />
          ) : (
            <p className="empty">No courses found.</p>
          )}
        </Card>

        <Card
          title="Recent transactions"
          action={
            <Link className="link-btn" to="/admin/payments">
              View all
            </Link>
          }
        >
          {txQuery.error && (
            <div className="alert alert-error" role="alert">
              <span>{txQuery.error}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={txQuery.reload}
              >
                Retry
              </Button>
            </div>
          )}
          {txQuery.loading ? (
            <p className="empty">Loading transactions…</p>
          ) : txRows.length > 0 ? (
            <DataTable
              rows={txRows}
              columns={[
                {
                  key: "user",
                  header: "User",
                  render: (r) => r.userName || r.userEmail || r.user || "—",
                },
                {
                  key: "amount",
                  header: "Amount",
                  render: (r) => r.amount ?? r.totalAmount ?? "—",
                },
                {
                  key: "status",
                  header: "Status",
                  render: (r) => (r.status ? <Badge>{r.status}</Badge> : "—"),
                },
              ]}
            />
          ) : (
            <p className="empty">No transactions found.</p>
          )}
        </Card>
      </div>
    </>
  );
}
