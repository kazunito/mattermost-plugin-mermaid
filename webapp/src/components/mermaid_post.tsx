import React from 'react';

import type {Post} from '@mattermost/types/posts';

import MarkdownSegment from './markdown_segment';
import MermaidDiagram from './mermaid_diagram';

import {splitMermaidBlocks} from '../mermaid_blocks';

type Props = {
    post: Post;
    isRHS?: boolean;
};

export default function MermaidPost({post, isRHS}: Props) {
    const segments = splitMermaidBlocks(post.message);

    return (
        <div className='mm-mermaid-post'>
            {segments.map((segment, index) => (segment.type === 'mermaid' ? (
                <MermaidDiagram
                    key={`mermaid-${index}`}
                    id={`mm-mermaid-${post.id}-${index}`}
                    source={segment.content}
                />
            ) : (
                <MarkdownSegment
                    key={`markdown-${index}`}
                    content={segment.content}
                    isRHS={isRHS}
                />
            )))}
        </div>
    );
}
