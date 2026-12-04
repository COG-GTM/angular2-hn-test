import { Link } from 'react-router-dom';
import { Story } from '../../models/story';
import { useSettings } from '../../context/SettingsContext';
import { formatCommentCount } from '../../utils/formatCommentCount';
import './Item.scss';

interface ItemProps {
    item: Story;
}

export function Item({ item }: ItemProps) {
    const { settings, toggleFavorite } = useSettings();

    const hasUrl = item.url && item.url.indexOf('http') === 0;
    const isFavorite = settings.favorites.includes(item.id);

    const favoriteButton = (
        <button
            type="button"
            className={'favorite-toggle' + (isFavorite ? ' active' : '')}
            onClick={() => toggleFavorite(item.id)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            {isFavorite ? '★' : '☆'}
        </button>
    );

    return (
        <div style={{ marginBottom: settings.listSpacing + 'px' }}>
            {hasUrl ? (
                <p>
                    {favoriteButton}
                    <a
                        className="title"
                        style={{ fontSize: settings.titleFontSize + 'px' }}
                        href={item.url}
                        target={settings.openLinkInNewTab ? '_blank' : undefined}
                        rel={settings.openLinkInNewTab ? 'noopener' : undefined}
                    >
                        {item.title}
                    </a>
                    {item.domain && <span className="domain">({item.domain})</span>}
                </p>
            ) : (
                <p>
                    {favoriteButton}
                    <Link
                        className="title"
                        style={{ fontSize: settings.titleFontSize + 'px' }}
                        to={`/item/${item.id}`}
                    >
                        {item.title}
                    </Link>
                </p>
            )}
            <div className="subtext-palm">
                {item.type !== 'job' && (
                    <div className="details">
                        <span className="name"><Link to={`/user/${item.user}`}>{item.user}</Link></span>
                        <span className="right">{item.points} ★</span>
                    </div>
                )}
                <div className="details">
                    {item.time_ago}
                    {item.type !== 'job' && (
                        <Link to={`/item/${item.id}`} className="comment-number">
                            {' '}• {formatCommentCount(item.comments_count)}
                        </Link>
                    )}
                </div>
            </div>
            <div className="subtext-laptop">
                {item.type !== 'job' && (
                    <span>
                        {item.points} points by{' '}
                        <Link to={`/user/${item.user}`}>{item.user}</Link>
                    </span>
                )}
                <span className={item.type !== 'job' ? 'item-details' : undefined}>
                    {item.time_ago}
                    {item.type !== 'job' && (
                        <span>
                            {' '}|{' '}
                            <Link to={`/item/${item.id}`}>
                                {formatCommentCount(item.comments_count)}
                            </Link>
                        </span>
                    )}
                </span>
            </div>
        </div>
    );
}
