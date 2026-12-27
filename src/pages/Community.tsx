import { Link } from 'react-router-dom';
import { OFFICE_HOURS, POSTS } from '../data/community';
import { Notice, PageHeader } from '../components/Common';
import { Icon, type IconName } from '../components/Icon';

const KIND_ICON: Record<string, IconName> = { Announcement: 'megaphone', Discussion: 'users', Showcase: 'target' };

export default function Community() {
  return (
    <div className="container stack-lg">
      <PageHeader title="Community" eyebrow="Build together" lead="Announcements, questions and work in progress from the club." />
      <Notice title="Illustrative content">Posts and names on this page are fictional examples for the prototype.</Notice>

      <div className="community">
        <section aria-labelledby="posts-h">
          <h2 id="posts-h">Latest posts</h2>
          <ul className="post-list">
            {POSTS.map((p) => (
              <li key={p.id} className="card post">
                <p className={`post__kind post__kind--${p.kind.toLowerCase()}`}>
                  <Icon name={KIND_ICON[p.kind]} size={18} />
                  {p.kind}
                </p>
                <h3 className="h3">{p.title}</h3>
                <p>{p.body}</p>
                <p className="post__meta muted small">
                  {p.author} · {p.age} · {p.replies} replies
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="stack" aria-label="Club information">
          <section className="card" aria-labelledby="hours-h">
            <h2 id="hours-h" className="h3">
              Office hours
            </h2>
            <ul className="hours">
              {OFFICE_HOURS.map((h) => (
                <li key={h.day}>
                  <span className="hours__day">{h.day}</span>
                  <span className="hours__time">{h.time}</span>
                  <span className="muted small">{h.topic}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="card" aria-labelledby="rules-h">
            <h2 id="rules-h" className="h3">
              Community guidelines
            </h2>
            <ul className="plain-list">
              <li>Be kind and specific when giving feedback.</li>
              <li>Credit code, tools and people that helped you.</li>
              <li>Never share real personal data in projects.</li>
            </ul>
          </section>
          <section className="card card--accent" aria-labelledby="cta-h">
            <h2 id="cta-h" className="h3">
              See who is leading
            </h2>
            <p className="muted">Check the rankings and find someone to swap feedback with.</p>
            <Link className="btn btn--secondary" to="/rankings">
              <Icon name="trophy" size={18} />
              Open rankings
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
