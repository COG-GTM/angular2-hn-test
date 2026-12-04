import fetch from 'unfetch';
import { Story } from '../models/story';
import { User } from '../models/user';
import { PollResult } from '../models/poll-result';

const baseUrl = 'https://node-hnapi.herokuapp.com';

export async function fetchFeed(feedType: string, page: number): Promise<Story[]> {
    const res = await fetch(`${baseUrl}/${feedType}?page=${page}`);
    return res.json();
}

export async function fetchItemContent(id: number): Promise<Story> {
    const res = await fetch(`${baseUrl}/item/${id}`);
    const story: Story = await res.json();
    if (story.type === 'poll') {
        const numberOfPollOptions = story.poll.length;
        story.poll_votes_count = 0;
        const pollPromises = [];
        for (let i = 1; i <= numberOfPollOptions; i++) {
            pollPromises.push(fetchPollContent(story.id + i));
        }
        const pollResults = await Promise.all(pollPromises);
        for (let i = 0; i < pollResults.length; i++) {
            story.poll[i] = pollResults[i];
            story.poll_votes_count += pollResults[i].points;
        }
    }
    return story;
}

// Fetches only the item itself, without the extra poll-option requests, for list rows.
export async function fetchItemSummary(id: number): Promise<Story> {
    const res = await fetch(`${baseUrl}/item/${id}`);
    const story = await res.json();
    // node-hnapi answers unknown items with HTTP 200 and an `{ error }` body.
    if (!res.ok || story.error || typeof story.id !== 'number') {
        throw new Error(`Failed to load item ${id}`);
    }
    return story;
}

export async function fetchPollContent(id: number): Promise<PollResult> {
    const res = await fetch(`${baseUrl}/item/${id}`);
    return res.json();
}

export async function fetchUser(id: string): Promise<User> {
    const res = await fetch(`${baseUrl}/user/${id}`);
    return res.json();
}
