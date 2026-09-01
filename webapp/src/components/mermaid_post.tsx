import React, {useEffect, useRef, useState} from 'react';
import {FormattedMessage} from 'react-intl';

import type {Post} from '@mattermost/types/posts';

import MarkdownSegment from './markdown_segment';
import MermaidDiagram from './mermaid_diagram';

import {splitMermaidBlocks} from '../mermaid_blocks';

type Props = {
    post: Post;
    isRHS?: boolean;
};

export const COLLAPSED_POST_HEIGHT = 600;
export const COLLAPSED_RHS_POST_HEIGHT = 300;

export default function MermaidPost({post, isRHS}: Props) {
    const segments = splitMermaidBlocks(post.message);
    const contentRef = useRef<HTMLDivElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [isOverflowing, setIsOverflowing] = useState(false);
    const collapsedHeight = isRHS ? COLLAPSED_RHS_POST_HEIGHT : COLLAPSED_POST_HEIGHT;
    const contentId = `mm-mermaid-content-${post.id}`;

    useEffect(() => {
        setExpanded(false);
    }, [post.id, post.message]);

    useEffect(() => {
        const content = contentRef.current;
        if (!content) {
            return undefined;
        }

        const updateOverflow = () => setIsOverflowing(content.scrollHeight > collapsedHeight);
        updateOverflow();

        const observer = new ResizeObserver(updateOverflow);
        observer.observe(content);

        return () => observer.disconnect();
    }, [collapsedHeight, post.message]);

    return (
        <div className='mm-mermaid-post'>
            <div
                className={`mm-mermaid-post__viewport${!expanded && isOverflowing ? ' mm-mermaid-post__viewport--collapsed' : ''}`}
                id={contentId}
                style={!expanded && isOverflowing ? {maxHeight: collapsedHeight} : undefined}
            >
                <div ref={contentRef}>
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
            </div>
            {isOverflowing && (
                <div className='mm-mermaid-post__expand-row'>
                    <button
                        aria-controls={contentId}
                        aria-expanded={expanded}
                        className='mm-mermaid-post__expand'
                        type='button'
                        onClick={() => setExpanded((current) => !current)}
                    >
                        <i
                            aria-hidden='true'
                            className={`icon icon-chevron-${expanded ? 'up' : 'down'}`}
                        />
                        {expanded ? (
                            <FormattedMessage
                                defaultMessage='Collapse'
                                id='com.kazunito.mermaid.post.collapse'
                            />
                        ) : (
                            <FormattedMessage
                                defaultMessage='Show more'
                                id='com.kazunito.mermaid.post.show_more'
                            />
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
