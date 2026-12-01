import './ErrorWindow.css';
import { Button } from './Button';
import { strings } from '../../strings';

interface ErrorWindowProps {
  slugs: readonly string[];
  homeHref: string;
}

export function ErrorWindow({
  slugs,
  homeHref,
}: ErrorWindowProps): React.JSX.Element {
  return (
    <section
      className="sp-enoent-window"
      data-enoent-slugs={slugs.join(' ')}
      aria-labelledby="enoent-title"
    >
      <div className="sp-enoent-bar" aria-hidden="true">
        <span className="sp-enoent-dot" />
        <span className="sp-enoent-dot" />
        <span className="sp-enoent-dot" />
        <span className="sp-enoent-file text-sm">
          {strings.enoent.windowFile}
        </span>
      </div>
      <div className="sp-enoent-body">
        <h1 id="enoent-title" className="text-3xl sp-notfound-title">
          {strings.notFound.title}
        </h1>
        <p className="sp-enoent-line text-sm">
          {strings.enoent.errorLine}
          <span className="sp-enoent-path"></span>
        </p>
        <p className="sp-enoent-suggest-row text-sm">
          {strings.enoent.didYouMeanPrefix}
          <a
            className="sp-enoent-suggest"
            href={strings.enoent.defaultSuggestion}
          >
            {strings.enoent.defaultSuggestion}
          </a>
          {strings.enoent.didYouMeanSuffix}
        </p>
        <Button variant="primary" href={homeHref}>
          {strings.notFound.homeLink}
        </Button>
      </div>
    </section>
  );
}
