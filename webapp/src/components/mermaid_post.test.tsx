import {act, fireEvent, render, screen} from '@testing-library/react';
import React from 'react';
import {IntlProvider} from 'react-intl';

import type {Post} from '@mattermost/types/posts';

import MermaidPost from './mermaid_post';

jest.mock('./mermaid_diagram', () => ({id, source}: {id: string; source: string}) => (
    <div data-testid={id}>{source}</div>
));

let resizeCallback: ResizeObserverCallback;

class ResizeObserverMock {
    constructor(callback: ResizeObserverCallback) {
        resizeCallback = callback;
    }

    observe = jest.fn();
    disconnect = jest.fn();
}

function renderPost(post: Post, locale = 'en', messages: Record<string, string> = {}) {
    return render(
        <IntlProvider
            locale={locale}
            messages={messages}
        >
            <MermaidPost post={post}/>
        </IntlProvider>,
    );
}

describe('MermaidPost', () => {
    beforeEach(() => {
        window.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
        window.PostUtils = {
            formatText: jest.fn((text) => text),
            messageHtmlToComponent: jest.fn((html) => <span>{html}</span>),
        };
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('renders standard Markdown and each Mermaid block', () => {
        const post = {
            id: 'post-id',
            message: 'Before\n```mermaid\ngraph TD\nA-->B\n```\nAfter\n```mermaid\npie\n"A" : 1\n```',
        } as Post;

        renderPost(post);

        expect(screen.getByText('Before')).toBeInTheDocument();
        expect(screen.getByText('After')).toBeInTheDocument();
        expect(screen.getByTestId('mm-mermaid-post-id-1')).toHaveTextContent('graph TD');
        expect(screen.getByTestId('mm-mermaid-post-id-3')).toHaveTextContent('pie');
        expect(window.PostUtils.formatText).toHaveBeenCalledTimes(2);
    });

    test('collapses overflowing content and allows it to be expanded again', () => {
        let contentHeight = 700;
        jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => contentHeight);
        const post = {
            id: 'long-post',
            message: 'Before\n```mermaid\ngraph TD\nA-->B\n```\nAfter',
        } as Post;

        renderPost(post);

        const viewport = document.getElementById('mm-mermaid-content-long-post');
        expect(viewport).not.toBeNull();
        const expandButton = screen.getByRole('button', {name: 'Show more'});
        expect(viewport).toHaveClass('mm-mermaid-post__viewport--collapsed');
        expect(viewport).toHaveStyle({maxHeight: '600px'});
        expect(expandButton).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(expandButton);
        expect(viewport).not.toHaveClass('mm-mermaid-post__viewport--collapsed');
        expect(screen.getByRole('button', {name: 'Collapse'})).toHaveAttribute('aria-expanded', 'true');

        fireEvent.click(screen.getByRole('button', {name: 'Collapse'}));
        expect(viewport).toHaveClass('mm-mermaid-post__viewport--collapsed');

        contentHeight = 500;
        act(() => resizeCallback([], {} as ResizeObserver));
        expect(screen.queryByRole('button', {name: 'Show more'})).not.toBeInTheDocument();
    });

    test('does not show an expand control for short content', () => {
        jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(500);
        const post = {
            id: 'short-post',
            message: 'Short\n```mermaid\ngraph TD\nA-->B\n```',
        } as Post;

        renderPost(post);

        expect(screen.queryByRole('button', {name: 'Show more'})).not.toBeInTheDocument();
        expect(document.getElementById('mm-mermaid-content-short-post')).not.toHaveClass('mm-mermaid-post__viewport--collapsed');
    });

    test('uses the translations registered for the Mattermost locale', () => {
        jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(700);
        const post = {
            id: 'translated-post',
            message: 'Long\n```mermaid\ngraph TD\nA-->B\n```',
        } as Post;
        const messages = {
            'com.kazunito.mermaid.post.collapse': '折りたたむ',
            'com.kazunito.mermaid.post.show_more': 'さらに表示',
        };

        renderPost(post, 'ja', messages);

        fireEvent.click(screen.getByRole('button', {name: 'さらに表示'}));
        expect(screen.getByRole('button', {name: '折りたたむ'})).toHaveAttribute('aria-expanded', 'true');
    });
});
