import { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import Card from './Card.jsx';
import DataTable from './DataTable.jsx';
import Button from './Button.jsx';

/**
 * Reusable list page (title, search, status tabs, table, add button).
 * props: title, subtitle, addLabel, columns, rows, statusKey, tabs
 */
export default function ResourcePage({ title, subtitle, addLabel, columns, rows, statusKey = 'status', tabs = [] }) {
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(
    () =>
      rows
        .filter((r) => tab === 'All' || r[statusKey] === tab)
        .filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase())),
    [rows, tab, q, statusKey]
  );
  const count = (t) => (t === 'All' ? rows.length : rows.filter((r) => r[statusKey] === t).length);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page-sub">{subtitle}</p>}
        </div>
        {addLabel && <Button><Plus size={16} /> {addLabel}</Button>}
      </div>

      <Card>
        <div className="toolbar">
          <div className="search">
            <Search size={16} />
            <input placeholder={`Search ${title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {tabs.length > 0 && (
            <div className="pills">
              {['All', ...tabs].map((t) => (
                <button key={t} className={t === tab ? 'pill active' : 'pill'} onClick={() => setTab(t)}>
                  {t} <span>{count(t)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {filtered.length ? (
          <DataTable columns={columns} rows={filtered} />
        ) : (
          <p className="empty">Nothing matches. Try another search or filter.</p>
        )}
      </Card>
    </>
  );
}
