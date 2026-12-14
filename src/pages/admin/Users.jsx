import ResourcePage from '../../components/common/ResourcePage.jsx';
import Badge from '../../components/common/Badge.jsx';
import { users } from '../../data/mock.js';

export default function Users() {
  return (
    <ResourcePage
      title="Users" subtitle="Learners and creators / mentors."
      addLabel="Invite user" rows={users} tabs={['Active', 'Pending', 'Inactive']}
      columns={[
        { key: 'name', header: 'Name', render: (r) => <span className="cell-title">{r.name}</span> },
        { key: 'email', header: 'Email' },
        { key: 'role', header: 'Role' },
        { key: 'joined', header: 'Joined' },
        { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
    />
  );
}
