import { Link } from 'react-router-dom';
import { EmptyState, PageHeader } from '../components/Common';

export default function NotFound() {
  return (
    <div className="container narrow stack-lg">
      <PageHeader title="Page not found" />
      <EmptyState
        title="We could not find that page"
        action={
          <Link className="btn btn--primary" to="/challenges">
            Go to challenges
          </Link>
        }
      >
        The link may be mistyped, or the challenge may not exist. There are six challenges, numbered 1 to 6.
      </EmptyState>
    </div>
  );
}
