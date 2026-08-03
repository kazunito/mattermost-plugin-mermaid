import React from 'react';

type Props = {
    content: string;
    isRHS?: boolean;
};

export default function MarkdownSegment({content, isRHS}: Props) {
    if (!content.trim()) {
        return null;
    }

    const html = window.PostUtils.formatText(content);
    return <>{window.PostUtils.messageHtmlToComponent(html, isRHS)}</>;
}
