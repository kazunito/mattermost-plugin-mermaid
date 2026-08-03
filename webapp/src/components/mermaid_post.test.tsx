import {render, screen} from '@testing-library/react';
import React from 'react';

import type {Post} from '@mattermost/types/posts';

import MermaidPost from './mermaid_post';

jest.mock('./mermaid_diagram', () => ({id, source}: {id: string; source: string}) => (
    <div data-testid={id}>{source}</div>
));

describe('MermaidPost', () => {
    beforeEach(() => {
        window.PostUtils = {
            formatText: jest.fn((text) => text),
            messageHtmlToComponent: jest.fn((html) => <span>{html}</span>),
        };
    });

    test('renders standard Markdown and each Mermaid block', () => {
        const post = {
            id: 'post-id',
            message: 'Before\n```mermaid\ngraph TD\nA-->B\n```\nAfter\n```mermaid\npie\n"A" : 1\n```',
        } as Post;

        render(<MermaidPost post={post}/>);

        expect(screen.getByText('Before')).toBeInTheDocument();
        expect(screen.getByText('After')).toBeInTheDocument();
        expect(screen.getByTestId('mm-mermaid-post-id-1')).toHaveTextContent('graph TD');
        expect(screen.getByTestId('mm-mermaid-post-id-3')).toHaveTextContent('pie');
        expect(window.PostUtils.formatText).toHaveBeenCalledTimes(2);
    });
});
