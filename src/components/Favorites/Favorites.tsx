import { useEffect, useState } from 'react';
import { Story } from '../../models/story';
import { useSettings } from '../../context/SettingsContext';
import { fetchItemSummary } from '../../services/hackerNewsApi';
import { Item } from '../Item/Item';
import { Loader } from '../Loader/Loader';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import '../Feed/Feed.scss';
import './Favorites.scss';

export function Favorites() {
    const { settings } = useSettings();
    const [stories, setStories] = useState<Record<number, Story>>({});
    const [pendingCount, setPendingCount] = useState(settings.favorites.length);
    const [failedCount, setFailedCount] = useState(0);

    // Favorites are fetched once per visit and shown as each one arrives;
    // un-starring here hides the story without refetching.
    useEffect(() => {
        let cancelled = false;
        settings.favorites.forEach((id) => {
            fetchItemSummary(id)
                .then((story) => {
                    if (!cancelled) setStories((prev) => ({ ...prev, [id]: story }));
                })
                .catch(() => {
                    if (!cancelled) setFailedCount((count) => count + 1);
                })
                .finally(() => {
                    if (!cancelled) setPendingCount((count) => count - 1);
                });
        });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadedCount = Object.keys(stories).length;
    const visibleItems = settings.favorites
        .map((id) => stories[id])
        .filter((item): item is Story => item !== undefined);
    const allFailed = pendingCount === 0 && failedCount > 0 && loadedCount === 0;

    return (
        <div className="main-content">
            {pendingCount > 0 && visibleItems.length === 0 && <Loader />}
            {allFailed && <ErrorMessage message="Could not load favorite stories." />}

            {failedCount > 0 && loadedCount > 0 && (
                <p className="favorites-notice">
                    {failedCount} saved {failedCount === 1 ? 'story' : 'stories'} could not be loaded.
                </p>
            )}

            {pendingCount === 0 && visibleItems.length === 0 && failedCount === 0 && (
                <p className="favorites-empty">
                    No favorites yet. Tap the ☆ next to a story to save it here.
                </p>
            )}

            {visibleItems.length > 0 && (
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
