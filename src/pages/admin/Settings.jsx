import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Settings() {
  const { user } = useAuth();
  return (
    <>
      <div className="page-head"><h1>Settings</h1></div>
      <Card title="Profile">
        <form className="auth-form" style={{ maxWidth: 420 }} onSubmit={(e) => e.preventDefault()}>
          <Input id="s-name" label="Name" defaultValue={user?.name} />
          <Input id="s-email" label="Email" type="email" defaultValue={user?.email} />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>
    </>
  );
}
