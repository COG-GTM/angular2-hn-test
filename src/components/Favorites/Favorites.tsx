import { useEffect, useState } from 'react';
import { Story } from '../../models/story';
import { useSettings } from '../../context/SettingsContext';
import { fetchItemContent } from '../../services/hackerNewsApi';
import { Item } from '../Item/Item';
import { Loader } from '../Loader/Loader';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import '../Feed/Feed.scss';
import './Favorites.scss';

export function Favorites() {
    const { settings } = useSettings();
    const [items, setItems] = useState<Story[] | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [failedCount, setFailedCount] = useState(0);

    // Favorites are fetched once per visit; un-starring here hides the story without refetching.
    useEffect(() => {
        let cancelled = false;
        Promise.allSettled(settings.favorites.map((id) => fetchItemContent(id))).then((results) => {
            if (cancelled) return;
            const stories = results
                .filter((result): result is PromiseFulfilledResult<Story> => result.status === 'fulfilled')
                .map((result) => result.value);
            if (stories.length === 0 && results.length > 0) {
                setErrorMessage('Could not load favorite stories.');
            } else {
                setItems(stories);
                setFailedCount(results.length - stories.length);
            }
        });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const visibleItems = items?.filter((item) => settings.favorites.includes(item.id));

    return (
        <div className="main-content">
            {!items && !errorMessage && <Loader />}
            {!items && errorMessage !== '' && <ErrorMessage message={errorMessage} />}

            {failedCount > 0 && (
                <p className="favorites-notice">
                    {failedCount} saved {failedCount === 1 ? 'story' : 'stories'} could not be loaded.
                </p>
            )}

            {visibleItems && visibleItems.length === 0 && failedCount === 0 && (
                <p className="favorites-empty">
                    No favorites yet. Tap the ☆ next to a story to save it here.
                </p>
            )}

            {visibleItems && visibleItems.length > 0 && (
                <ol className="list-margin">
                    {visibleItems.map((item) => (
                        <li key={item.id} className="post">
                            <Item item={item} />
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
